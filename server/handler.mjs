import crypto from 'node:crypto';
import {
  readDb,
  writeDb,
  syncEnvAdmin,
  verifyPassword,
  hashPassword,
  appendAuditLog,
  pushClientNotification,
} from './db.mjs';
import {
  computeProjectLedgers,
  computeBusinessSummary,
  computeAnalytics,
} from './finance.mjs';
import {
  calculateEmiSchedule,
  createDefaultStages,
  computeProjectProgress,
  toMoney,
} from './emi.mjs';

const ADMIN_COOKIE = 'orion_admin_session';
const CLIENT_COOKIE = 'orion_client_session';
const MEMBER_COOKIE = 'orion_member_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

const failedAttemptsByIp = new Map();

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    ...extraHeaders,
  });
  res.end(body);
}

/**
 * Prevents prototype pollution & mass-assignment by whitelisting allowed fields only.
 */
function pickAllowed(body, allowedKeys) {
  const out = {};
  if (!body || typeof body !== 'object') return out;
  for (const key of allowedKeys) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
      out[key] = body[key];
    }
  }
  return out;
}

/**
 * Validates data URL MIME types and blocks executable/XSS payloads (HTML, SVG, JS).
 */
function isSafeDataUrl(dataUrl, allowedPrefixes) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return false;
  if (dataUrl.length > 6_800_000) return false; // ~5MB binary limit
  const lower = dataUrl.slice(0, 64).toLowerCase();
  return allowedPrefixes.some((p) => lower.startsWith(p));
}

const SAFE_RECEIPT_DATA_PREFIXES = [
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/png;base64,',
  'data:image/webp;base64,',
  'data:application/pdf;base64,',
];

const BLOCKED_DOC_DATA_PREFIXES = [
  'data:text/html',
  'data:image/svg',
  'data:application/javascript',
  'data:text/javascript',
  'data:application/x-msdownload',
];

function isSafeDocumentDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return false;
  if (dataUrl.length > 6_800_000) return false;
  const lower = dataUrl.slice(0, 64).toLowerCase();
  return !BLOCKED_DOC_DATA_PREFIXES.some((b) => lower.startsWith(b));
}

/**
 * Defense-in-depth CSRF Origin check for all state-changing HTTP methods.
 */
function isOriginAllowed(req) {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const origin = req.headers?.origin;
  if (!origin) return true; // Non-browser or same-origin without Origin header
  const host = String(req.headers?.host || '').toLowerCase();
  try {
    const parsedOrigin = new URL(String(origin));
    return parsedOrigin.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.reject(new Error('Invalid JSON body'));
    }
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 8_000_000) reject(new Error('Payload too large (max 8MB)'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return cookies;
}

function signToken(payloadObj, secret) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyToken(token, secret, expectedRole) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, providedSig] = token.split('.');
  if (!payloadB64 || !providedSig) return null;
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const a = crypto.createHash('sha256').update(providedSig).digest();
  const b = crypto.createHash('sha256').update(expectedSig).digest();
  if (!crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    if (payload.role !== expectedRole || typeof payload.email !== 'string') return null;
    return payload;
  } catch {
    return null;
  }
}

function isLocalHost(req) {
  const host = String(req.headers?.host || '');
  return host.startsWith('localhost') || host.startsWith('127.0.0.1');
}

function buildCookie(name, value, maxAgeSeconds, req) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (!isLocalHost(req)) parts.push('Secure');
  return parts.join('; ');
}

function getClientIp(req) {
  return String(req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1')
    .split(',')[0]
    .trim();
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry) return { blocked: false, retryAfterSeconds: 0 };
  if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    failedAttemptsByIp.delete(ip);
    return { blocked: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - entry.windowStart)) / 1000)),
    };
  }
  return { blocked: false, retryAfterSeconds: 0 };
}

function recordFailure(ip) {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    failedAttemptsByIp.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
    failedAttemptsByIp.set(ip, entry);
  }
}

function getVerifiedAdmin(req, db) {
  const cookies = parseCookies(req.headers?.cookie || '');
  const payload = verifyToken(cookies[ADMIN_COOKIE], db.sessionSecret, 'admin');
  if (!payload) return null;
  const admin = db.admins.find((a) => a.email === payload.email);
  if (!admin) return null;
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: 'admin',
    provider: 'admin',
    createdAt: admin.createdAt,
  };
}

function normalizeClientCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

function safeEqualCode(inputCode, savedCode) {
  const a = crypto.createHash('sha256').update(normalizeClientCode(inputCode)).digest();
  const b = crypto.createHash('sha256').update(normalizeClientCode(savedCode)).digest();
  return crypto.timingSafeEqual(a, b);
}

function getVerifiedMember(req, db) {
  const cookies = parseCookies(req.headers?.cookie || '');
  const payload = verifyToken(cookies[MEMBER_COOKIE], db.sessionSecret, 'member');
  if (!payload) return null;
  const acc = db.memberUsers.find((u) => u.email === payload.email);
  if (!acc) return null;
  return {
    id: acc.id,
    name: acc.name,
    email: acc.email,
    role: 'member',
    provider: 'email',
    createdAt: acc.createdAt,
  };
}

function getVerifiedClient(req, db) {
  const cookies = parseCookies(req.headers?.cookie || '');
  const payload = verifyToken(cookies[CLIENT_COOKIE], db.sessionSecret, 'client');
  if (!payload || !payload.codeId) return null;

  const codeRec = db.clientCodes.find((c) => c.id === payload.codeId && c.active !== false);
  if (!codeRec) return null;

  const clientRec = db.clients.find((c) => c.id === codeRec.clientId);
  return {
    id: codeRec.id,
    clientId: clientRec?.id || codeRec.clientId,
    name: clientRec?.name || codeRec.clientName || 'Client',
    email: clientRec?.email || codeRec.clientEmail || '',
    role: 'client',
    provider: 'client-code',
    clientCode: codeRec.code,
    createdAt: codeRec.createdAt,
  };
}

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
}

function isDuplicateUtr(db, utr, excludeSubmissionId = '') {
  const clean = String(utr || '').trim().toLowerCase();
  if (!clean) return false;
  const inPayments = db.payments.some(
    (p) =>
      p.status === 'Verified' &&
      p.reference &&
      p.reference.trim().toLowerCase() === clean
  );
  const inSubmissions = db.paymentSubmissions.some(
    (s) =>
      s.id !== excludeSubmissionId &&
      s.status === 'Approved' &&
      s.utr &&
      s.utr.trim().toLowerCase() === clean
  );
  return inPayments || inSubmissions;
}

function computeWalletSummary(db) {
  let totalCredits = 0;
  let totalDebits = 0;
  const byProject = {};

  for (const entry of db.walletLedger) {
    const amt = toMoney(entry.amount);
    if (entry.type === 'credit') {
      totalCredits = toMoney(totalCredits + amt);
      if (entry.projectId) {
        byProject[entry.projectId] = toMoney((byProject[entry.projectId] || 0) + amt);
      }
    } else {
      totalDebits = toMoney(totalDebits + amt);
      if (entry.projectId) {
        byProject[entry.projectId] = toMoney((byProject[entry.projectId] || 0) - amt);
      }
    }
  }

  return {
    currentBalance: toMoney(totalCredits - totalDebits),
    totalCredits,
    totalDebits,
    projectAllocations: byProject,
  };
}

function normalizeProjectForResponse(project) {
  const stages = Array.isArray(project.stages) && project.stages.length > 0 ? project.stages : [];
  const activeStage =
    stages.find((s) => s.status === 'Active' || s.status === 'Requires Client Action') ||
    stages.find((s) => s.status !== 'Completed') ||
    stages[stages.length - 1];

  return {
    ...project,
    projectCode: project.projectCode || `ORN-${project.id.slice(-6).toUpperCase()}`,
    stages,
    currentStageName: activeStage?.name || project.status || 'Not Started',
    progress: computeProjectProgress(project),
  };
}

function sanitizeProjectForClient(project) {
  const normalized = normalizeProjectForResponse(project);
  return {
    id: normalized.id,
    projectCode: normalized.projectCode,
    clientId: normalized.clientId,
    title: normalized.title,
    category: normalized.category,
    clientDescription: normalized.clientDescription || normalized.description || '',
    scope: normalized.scope || '',
    quotationAmount: normalized.quotationAmount,
    approvedChangeOrders: normalized.approvedChangeOrders || 0,
    credits: normalized.credits || 0,
    advanceRequired: normalized.advanceRequired || 0,
    paymentTerms: normalized.paymentTerms || '',
    currency: normalized.currency || 'INR',
    startDate: normalized.startDate,
    deliveryDate: normalized.deliveryDate,
    status: normalized.status,
    currentStageName: normalized.currentStageName,
    progress: normalized.progress,
    paymentMode: normalized.paymentMode || 'advance_balance',
    emi: normalized.emi || null,
    // Strip internal admin notes from stages & milestones
    stages: normalized.stages.map(({ internalNotes: _in, ...pubStage }) => pubStage),
    milestones: (normalized.milestones || []).map(({ internalNotes: _in, ...pubMs }) => pubMs),
    deliveryLinks: normalized.deliveryLinks || [],
    documents: (normalized.documents || []).filter((d) => d.clientVisible !== false),
    createdAt: normalized.createdAt,
  };
}

function buildBootstrapPayload(db) {
  const normalizedProjects = db.projects.map(normalizeProjectForResponse);
  const projectLedgers = computeProjectLedgers({ ...db, projects: normalizedProjects });
  const summary = computeBusinessSummary(db, projectLedgers);
  const analytics = computeAnalytics(db, projectLedgers);
  const walletSummary = computeWalletSummary(db);

  // Compute duplicate UTR flags live for submissions
  const enrichedSubmissions = db.paymentSubmissions.map((s) => ({
    ...s,
    isDuplicateUtr: isDuplicateUtr(db, s.utr, s.id),
  }));

  return {
    ok: true,
    summary,
    projectLedgers,
    analytics,
    walletSummary,
    clients: db.clients,
    clientCodes: db.clientCodes,
    leads: db.leads,
    projects: normalizedProjects,
    invoices: db.invoices,
    payments: db.payments,
    paymentSubmissions: enrichedSubmissions,
    paymentSettings: db.paymentSettings,
    walletLedger: db.walletLedger,
    notifications: db.notifications.slice(0, 100),
    expenses: db.expenses,
    bankStatements: db.bankStatements,
    services: db.services,
    portfolio: db.portfolio,
    messages: db.messages,
    cms: db.cms,
    settings: db.settings,
    auditLogs: db.auditLogs.slice(0, 150),
    loginHistory: db.loginHistory.slice(0, 50),
  };
}

export async function handleApiRequest(req, res) {
  const host = req.headers?.host || 'localhost:3000';
  const url = new URL(req.url || '/', `http://${host}`);
  const pathname = url.pathname;

  if (!isOriginAllowed(req)) {
    return sendJson(res, 403, { ok: false, error: 'Cross-origin request blocked.' });
  }

  try {
    // ════════════════════════════════════════════════════════════════
    // 1. FIRST-TIME ADMIN SETUP (/api/admin-setup)
    // ════════════════════════════════════════════════════════════════
    if (pathname === '/api/admin-setup' && req.method === 'POST') {
      const db = syncEnvAdmin(readDb());
      if (db.admins.length > 0) {
        return sendJson(res, 403, {
          ok: false,
          error: 'An admin account is already configured. Please sign in normally.',
        });
      }

      const body = await readJsonBody(req);
      const name = String(body.name || 'Orion Admin').trim() || 'Orion Admin';
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { ok: false, error: 'Please enter a valid admin email.' });
      }
      if (password.length < 8) {
        return sendJson(res, 400, { ok: false, error: 'Admin password must be at least 8 characters.' });
      }

      const now = Date.now();
      const adminRecord = {
        id: makeId('admin'),
        name,
        email,
        role: 'admin',
        passwordHash: hashPassword(password),
        createdAt: new Date(now).toISOString(),
      };
      db.admins.push(adminRecord);
      appendAuditLog(db, email, 'ADMIN_SETUP', 'auth', 'Initial admin account created');
      writeDb(db);

      const token = signToken(
        { email, role: 'admin', iat: now, exp: now + SESSION_TTL_SECONDS * 1000 },
        db.sessionSecret
      );

      return sendJson(
        res,
        201,
        {
          ok: true,
          admin: {
            id: adminRecord.id,
            name: adminRecord.name,
            email: adminRecord.email,
            role: 'admin',
            provider: 'admin',
            createdAt: adminRecord.createdAt,
          },
        },
        { 'Set-Cookie': buildCookie(ADMIN_COOKIE, token, SESSION_TTL_SECONDS, req) }
      );
    }

    // ════════════════════════════════════════════════════════════════
    // 2. ADMIN AUTH (/api/admin-auth)
    // ════════════════════════════════════════════════════════════════
    if (pathname === '/api/admin-auth') {
      const db = syncEnvAdmin(readDb());

      if (req.method === 'GET') {
        const admin = getVerifiedAdmin(req, db);
        return sendJson(res, 200, {
          authenticated: Boolean(admin),
          configured: db.admins.length > 0,
          admin: admin || undefined,
        });
      }

      if (req.method === 'DELETE') {
        const admin = getVerifiedAdmin(req, db);
        if (admin) {
          appendAuditLog(db, admin.email, 'LOGOUT', 'auth', 'Admin signed out');
          writeDb(db);
        }
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildCookie(ADMIN_COOKIE, '', 0, req) });
      }

      if (req.method === 'POST') {
        if (db.admins.length === 0) {
          return sendJson(res, 409, {
            ok: false,
            needsSetup: true,
            error: 'No admin account exists yet. Create your first admin account below.',
          });
        }

        const ip = getClientIp(req);
        const limit = checkRateLimit(ip);
        if (limit.blocked) {
          return sendJson(
            res,
            429,
            { ok: false, error: `Too many failed attempts. Wait ${Math.ceil(limit.retryAfterSeconds / 60)} min.` },
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const match = db.admins.find((a) => a.email === email);
        const valid = Boolean(match && verifyPassword(password, match.passwordHash));

        db.loginHistory.unshift({ id: makeId('log'), email, ip, success: valid, timestamp: new Date().toISOString() });
        if (db.loginHistory.length > 100) db.loginHistory = db.loginHistory.slice(0, 100);

        if (!valid) {
          recordFailure(ip);
          writeDb(db);
          return sendJson(res, 401, { ok: false, error: 'Invalid admin credentials.' });
        }

        failedAttemptsByIp.delete(ip);
        appendAuditLog(db, match.email, 'LOGIN', 'auth', `Admin signed in from ${ip}`);
        writeDb(db);

        const now = Date.now();
        const token = signToken(
          { email: match.email, role: 'admin', iat: now, exp: now + SESSION_TTL_SECONDS * 1000 },
          db.sessionSecret
        );

        return sendJson(
          res,
          200,
          {
            ok: true,
            admin: {
              id: match.id,
              name: match.name,
              email: match.email,
              role: 'admin',
              provider: 'admin',
              createdAt: match.createdAt,
            },
          },
          { 'Set-Cookie': buildCookie(ADMIN_COOKIE, token, SESSION_TTL_SECONDS, req) }
        );
      }

      return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    }

    // ════════════════════════════════════════════════════════════════
    // 3A. NORMAL WEBSITE MEMBER AUTH (/api/member-auth)
    //     For general website users (enquiries & quotes — no Client Portal access)
    // ════════════════════════════════════════════════════════════════
    if (pathname === '/api/member-auth') {
      const db = syncEnvAdmin(readDb());

      if (req.method === 'GET') {
        const member = getVerifiedMember(req, db);
        return sendJson(res, 200, { authenticated: Boolean(member), member: member || undefined });
      }

      if (req.method === 'DELETE') {
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildCookie(MEMBER_COOKIE, '', 0, req) });
      }

      if (req.method === 'POST') {
        const ip = getClientIp(req);
        const limit = checkRateLimit(`member:${ip}`);
        if (limit.blocked) {
          return sendJson(
            res,
            429,
            { ok: false, error: `Too many failed attempts. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} min.` },
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await readJsonBody(req);
        const action = String(body.action || 'login');
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
          return sendJson(res, 400, { ok: false, error: 'Valid email and password (6+ chars) are required.' });
        }

        if (action === 'register') {
          const name = String(body.name || '').trim();
          if (name.length < 2) {
            return sendJson(res, 400, { ok: false, error: 'Please enter your full name.' });
          }
          if (db.memberUsers.some((u) => u.email === email)) {
            return sendJson(res, 409, { ok: false, error: 'An account with this email already exists. Please sign in.' });
          }

          const now = Date.now();
          const memberRec = {
            id: makeId('mbr'),
            name,
            email,
            passwordHash: hashPassword(password),
            createdAt: new Date(now).toISOString(),
          };
          db.memberUsers.push(memberRec);
          appendAuditLog(db, email, 'MEMBER_REGISTER', 'member_auth', `Member registered: ${email}`);
          writeDb(db);

          const token = signToken(
            { email, role: 'member', iat: now, exp: now + SESSION_TTL_SECONDS * 1000 },
            db.sessionSecret
          );

          return sendJson(
            res,
            201,
            {
              ok: true,
              member: {
                id: memberRec.id,
                name: memberRec.name,
                email: memberRec.email,
                role: 'member',
                provider: 'email',
                createdAt: memberRec.createdAt,
              },
            },
            {
              'Set-Cookie': [
                buildCookie(MEMBER_COOKIE, token, SESSION_TTL_SECONDS, req),
                buildCookie(CLIENT_COOKIE, '', 0, req),
              ],
            }
          );
        }

        const memberRec = db.memberUsers.find((u) => u.email === email);
        if (!memberRec || !verifyPassword(password, memberRec.passwordHash)) {
          recordFailure(`member:${ip}`);
          return sendJson(res, 401, { ok: false, error: 'Invalid email or password.' });
        }
        failedAttemptsByIp.delete(`member:${ip}`);

        const now = Date.now();
        const token = signToken(
          { email, role: 'member', iat: now, exp: now + SESSION_TTL_SECONDS * 1000 },
          db.sessionSecret
        );

        return sendJson(
          res,
          200,
          {
            ok: true,
            member: {
              id: memberRec.id,
              name: memberRec.name,
              email: memberRec.email,
              role: 'member',
              provider: 'email',
              createdAt: memberRec.createdAt,
            },
          },
          {
            'Set-Cookie': [
              buildCookie(MEMBER_COOKIE, token, SESSION_TTL_SECONDS, req),
              buildCookie(CLIENT_COOKIE, '', 0, req),
            ],
          }
        );
      }

      return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    }

    // ════════════════════════════════════════════════════════════════
    // 3B. CLIENT PORTAL CODE AUTHENTICATION (/api/client-auth)
    //     Strictly verifies Admin-issued Client Access Codes
    // ════════════════════════════════════════════════════════════════
    if (pathname === '/api/client-auth') {
      const db = syncEnvAdmin(readDb());

      if (req.method === 'GET') {
        const clientUser = getVerifiedClient(req, db);
        return sendJson(res, 200, { authenticated: Boolean(clientUser), client: clientUser || undefined });
      }

      if (req.method === 'DELETE') {
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildCookie(CLIENT_COOKIE, '', 0, req) });
      }

      if (req.method === 'POST') {
        const ip = getClientIp(req);
        const limit = checkRateLimit(`client:${ip}`);
        if (limit.blocked) {
          return sendJson(
            res,
            429,
            { ok: false, error: `Too many failed attempts. Please wait ${Math.ceil(limit.retryAfterSeconds / 60)} min.` },
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await readJsonBody(req);
        const submittedCode = normalizeClientCode(body.code || body.clientCode);

        if (submittedCode.length < 4 || submittedCode.length > 40) {
          return sendJson(res, 400, { ok: false, error: 'Please enter a valid Client Access Code.' });
        }

        let matchedCode = null;
        for (const entry of db.clientCodes) {
          if (entry && entry.code && safeEqualCode(submittedCode, entry.code)) {
            matchedCode = entry;
          }
        }

        if (!matchedCode) {
          recordFailure(`client:${ip}`);
          return sendJson(res, 401, {
            ok: false,
            error: 'Invalid Client Access Code. Please enter the exact code shared with you on WhatsApp.',
          });
        }

        if (matchedCode.active === false) {
          return sendJson(res, 403, {
            ok: false,
            error: 'This Client Access Code is currently inactive. Please contact Orion on WhatsApp.',
          });
        }

        failedAttemptsByIp.delete(`client:${ip}`);

        let clientRecord = db.clients.find(
          (c) =>
            (matchedCode.clientId && c.id === matchedCode.clientId) ||
            (matchedCode.clientEmail && c.email && c.email.toLowerCase() === matchedCode.clientEmail.toLowerCase())
        );

        if (!clientRecord) {
          clientRecord = {
            id: matchedCode.clientId || makeId('cli'),
            name: matchedCode.clientName || 'Client',
            email: matchedCode.clientEmail || '',
            phone: matchedCode.clientPhone || '',
            company: '',
            country: 'India',
            timezone: 'Asia/Kolkata (IST)',
            status: 'Active',
            notes: 'Linked via Client Access Code',
            createdAt: new Date().toISOString(),
          };
          db.clients.unshift(clientRecord);
          matchedCode.clientId = clientRecord.id;
        }

        const now = Date.now();
        matchedCode.lastUsedAt = new Date(now).toISOString();
        matchedCode.usedCount = (Number(matchedCode.usedCount) || 0) + 1;
        appendAuditLog(
          db,
          clientRecord.email || clientRecord.name,
          'CLIENT_CODE_LOGIN',
          'client_auth',
          `Client "${clientRecord.name}" signed in with code ${matchedCode.code}`
        );
        writeDb(db);

        const token = signToken(
          {
            email: String(clientRecord.email || matchedCode.clientEmail || ''),
            clientId: clientRecord.id,
            codeId: matchedCode.id,
            role: 'client',
            iat: now,
            exp: now + SESSION_TTL_SECONDS * 1000,
          },
          db.sessionSecret
        );

        return sendJson(
          res,
          200,
          {
            ok: true,
            client: {
              id: matchedCode.id,
              clientId: clientRecord.id,
              name: clientRecord.name,
              email: clientRecord.email || matchedCode.clientEmail || '',
              role: 'client',
              provider: 'client-code',
              clientCode: matchedCode.code,
              createdAt: matchedCode.createdAt,
            },
          },
          {
            'Set-Cookie': [
              buildCookie(CLIENT_COOKIE, token, SESSION_TTL_SECONDS, req),
              buildCookie(MEMBER_COOKIE, '', 0, req),
            ],
          }
        );
      }

      return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    }

    // ════════════════════════════════════════════════════════════════
    // 4. PUBLIC ENQUIRY SUBMISSION (/api/inquiries)
    // ════════════════════════════════════════════════════════════════
    if (pathname === '/api/inquiries' && req.method === 'POST') {
      const db = syncEnvAdmin(readDb());
      const body = await readJsonBody(req);
      const name = String(body.fullName || body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const requirements = String(body.description || body.requirements || '').trim();
      if (!name || !phone || !requirements) {
        return sendJson(res, 400, { ok: false, error: 'Name, phone, and project details are required.' });
      }
      const lead = {
        id: makeId('lead'),
        name,
        business: String(body.business || '').trim(),
        email: String(body.email || '').trim().toLowerCase(),
        phone,
        country: String(body.country || 'India').trim(),
        serviceInterested: String(body.projectType || body.serviceInterested || 'Website Project').trim(),
        estimatedBudget: String(body.selectedPackage || body.estimatedBudget || '').trim(),
        requirements,
        source: String(body.source || 'Website').trim(),
        stage: 'New',
        followUpDate: '',
        notes: '',
        createdAt: new Date().toISOString(),
      };
      db.leads.unshift(lead);
      appendAuditLog(db, lead.email || lead.name, 'CREATE', 'lead', `Website enquiry from ${lead.name}`);
      writeDb(db);
      return sendJson(res, 201, { ok: true, lead });
    }

    // ════════════════════════════════════════════════════════════════
    // 5. CLIENT PORTAL APIs (/api/client/* — Strictly Authenticated via HttpOnly Cookie)
    // ════════════════════════════════════════════════════════════════
    if (pathname.startsWith('/api/client/')) {
      const db = syncEnvAdmin(readDb());
      const verifiedClient = getVerifiedClient(req, db);
      if (!verifiedClient) {
        return sendJson(res, 401, { ok: false, error: 'Client authentication required.' });
      }

      const clientRecord = db.clients.find(
        (c) =>
          (verifiedClient.clientId && c.id === verifiedClient.clientId) ||
          (verifiedClient.email && c.email && c.email.toLowerCase() === verifiedClient.email.toLowerCase())
      );

      // ── GET /api/client/portal ──
      if (pathname === '/api/client/portal' && req.method === 'GET') {
        if (!clientRecord) {
          return sendJson(res, 200, {
            ok: true,
            client: null,
            projects: [],
            ledgers: [],
            invoices: [],
            payments: [],
            paymentSubmissions: [],
            notifications: [],
            paymentSettings: db.paymentSettings,
          });
        }

        const allLedgers = computeProjectLedgers(db);
        const clientProjects = db.projects
          .filter((p) => p.clientId === clientRecord.id)
          .map(sanitizeProjectForClient);
        const clientLedgers = allLedgers.filter((l) => l.clientId === clientRecord.id);
        const clientInvoices = db.invoices.filter((inv) => inv.clientId === clientRecord.id);
        const clientPayments = db.payments.filter((p) => p.clientId === clientRecord.id);
        const clientSubmissions = db.paymentSubmissions.filter((s) => s.clientId === clientRecord.id);
        const clientNotifications = db.notifications.filter(
          (n) => n.clientId === clientRecord.id || n.clientEmail === clientRecord.email.toLowerCase()
        );

        return sendJson(res, 200, {
          ok: true,
          client: {
            id: clientRecord.id,
            name: clientRecord.name,
            email: clientRecord.email,
            company: clientRecord.company,
            country: clientRecord.country,
            status: clientRecord.status,
          },
          projects: clientProjects,
          ledgers: clientLedgers,
          invoices: clientInvoices,
          payments: clientPayments,
          paymentSubmissions: clientSubmissions,
          notifications: clientNotifications,
          paymentSettings: db.paymentSettings,
        });
      }

      if (!clientRecord) {
        return sendJson(res, 404, { ok: false, error: 'Client profile not found.' });
      }

      // ── Client Stage Approval / Request Changes ──
      const stageApproveMatch = pathname.match(/^\/api\/client\/projects\/([^/]+)\/stages\/([^/]+)\/approve$/);
      if (stageApproveMatch && req.method === 'POST') {
        const projectId = decodeURIComponent(stageApproveMatch[1]);
        const stageId = decodeURIComponent(stageApproveMatch[2]);
        const project = db.projects.find((p) => p.id === projectId && p.clientId === clientRecord.id);
        if (!project) return sendJson(res, 404, { ok: false, error: 'Project not found.' });

        const stage = (project.stages || []).find((s) => s.id === stageId);
        if (!stage) return sendJson(res, 404, { ok: false, error: 'Stage not found.' });

        const body = await readJsonBody(req);
        const decision = body.decision === 'changes_requested' ? 'changes_requested' : 'approved';
        const note = String(body.note || '').trim();
        const nowIso = new Date().toISOString();

        stage.approvalStatus = decision;
        stage.approvalNote = note;
        stage.approvedBy = clientRecord.email;
        stage.approvedAt = nowIso;

        if (decision === 'approved') {
          stage.status = 'Completed';
          stage.actualEndDate = nowIso.slice(0, 10);
          // Advance next Upcoming stage to Active if any
          const nextStage = project.stages.find((s) => s.order > stage.order && s.status === 'Upcoming');
          if (nextStage) {
            nextStage.status = 'Active';
            if (!nextStage.startDate) nextStage.startDate = nowIso.slice(0, 10);
          }
        } else {
          stage.status = 'Active';
        }

        project.progress = computeProjectProgress(project);
        appendAuditLog(
          db,
          clientRecord.email,
          decision === 'approved' ? 'CLIENT_STAGE_APPROVED' : 'CLIENT_CHANGES_REQUESTED',
          'project_stage',
          `${project.title} → "${stage.name}": ${decision}${note ? ` (${note})` : ''}`
        );
        writeDb(db);
        return sendJson(res, 200, { ok: true, project: sanitizeProjectForClient(project) });
      }

      // ── Client Payment Mode & EMI Selection ──
      const emiSelectMatch = pathname.match(/^\/api\/client\/projects\/([^/]+)\/emi\/select$/);
      if (emiSelectMatch && req.method === 'POST') {
        const projectId = decodeURIComponent(emiSelectMatch[1]);
        const project = db.projects.find((p) => p.id === projectId && p.clientId === clientRecord.id);
        if (!project) return sendJson(res, 404, { ok: false, error: 'Project not found.' });

        const body = await readJsonBody(req);
        const paymentMode = ['full', 'advance_balance', 'emi'].includes(body.paymentMode)
          ? body.paymentMode
          : 'advance_balance';
        project.paymentMode = paymentMode;

        if (paymentMode === 'emi') {
          if (!project.emi || !project.emi.enabled) {
            return sendJson(res, 400, { ok: false, error: 'EMI is not enabled for this project by the administrator.' });
          }
          const chosenInstallments = Math.max(
            2,
            Math.min(36, Math.round(Number(body.installmentsCount) || project.emi.installmentsCount || 6))
          );
          const calc = calculateEmiSchedule({
            projectValue: project.emi.eligibleAmount || project.quotationAmount,
            advancePayment: project.emi.minAdvance || project.advanceRequired || 0,
            monthlyInterestRatePercent: project.emi.monthlyInterestRate ?? 2,
            installmentsCount: chosenInstallments,
            firstInstallmentDate: project.emi.firstInstallmentDate,
            monthlyDueDay: project.emi.monthlyDueDay || 5,
            existingSchedule: project.emi.schedule || [],
          });
          project.emi = {
            ...project.emi,
            installmentsCount: chosenInstallments,
            acceptedByClient: true,
            acceptedAt: new Date().toISOString(),
            ...calc,
          };
        }

        appendAuditLog(
          db,
          clientRecord.email,
          'CLIENT_PAYMENT_MODE',
          'project',
          `${project.title}: selected payment mode "${paymentMode}"`
        );
        writeDb(db);
        return sendJson(res, 200, { ok: true, project: sanitizeProjectForClient(project) });
      }

      // ── Client Early Repayment Request ──
      const earlyRepayMatch = pathname.match(/^\/api\/client\/projects\/([^/]+)\/emi\/early-repayment$/);
      if (earlyRepayMatch && req.method === 'POST') {
        const projectId = decodeURIComponent(earlyRepayMatch[1]);
        const project = db.projects.find((p) => p.id === projectId && p.clientId === clientRecord.id);
        if (!project || !project.emi?.enabled) {
          return sendJson(res, 404, { ok: false, error: 'EMI arrangement not found for this project.' });
        }

        const body = await readJsonBody(req);
        const reqType = ['partial', 'full_settlement', 'early_closure'].includes(body.type)
          ? body.type
          : 'full_settlement';
        const reqEntry = {
          id: makeId('erep'),
          type: reqType,
          amount: toMoney(body.amount),
          note: String(body.note || '').trim(),
          status: 'Pending',
          requestedAt: new Date().toISOString(),
        };
        project.emi.earlyRepaymentRequests = [reqEntry, ...(project.emi.earlyRepaymentRequests || [])];
        appendAuditLog(
          db,
          clientRecord.email,
          'EARLY_REPAYMENT_REQUEST',
          'emi',
          `${project.title}: ${reqType} (${reqEntry.amount})`
        );
        writeDb(db);
        return sendJson(res, 201, { ok: true, request: reqEntry });
      }

      // ── Client Payment Screenshot Upload + OCR Submission ──
      if (pathname === '/api/client/payment-submissions' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const projectId = String(body.projectId || '').trim();
        const invoiceId = String(body.invoiceId || '').trim();
        const project = db.projects.find((p) => p.id === projectId && p.clientId === clientRecord.id);
        if (!project) return sendJson(res, 404, { ok: false, error: 'Project not found for this client.' });

        const invoice = invoiceId
          ? db.invoices.find((i) => i.id === invoiceId && i.clientId === clientRecord.id)
          : null;

        const screenshotName = String(body.screenshotName || '').trim();
        const screenshotData = String(body.screenshotData || '');
        const screenshotType = String(body.screenshotType || '').toLowerCase();
        const allowedExt = /\.(jpg|jpeg|png|pdf)$/i;

        if (
          !screenshotName ||
          !screenshotData ||
          !allowedExt.test(screenshotName) ||
          !isSafeDataUrl(screenshotData, SAFE_RECEIPT_DATA_PREFIXES)
        ) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Please upload a valid JPG, JPEG, PNG, WebP, or PDF payment screenshot (max 5MB).',
          });
        }

        const ocr = body.ocrExtracted || {};
        const utr = String(body.utr || ocr.utr || '').trim();
        const submittedAmount = toMoney(body.submittedAmount || ocr.amount || invoice?.remainingBalance || 0);
        const dupUtr = isDuplicateUtr(db, utr);

        if (dupUtr) {
          return sendJson(res, 409, {
            ok: false,
            error: `UTR "${utr}" has already been verified and credited. Duplicate UTR submissions are blocked.`,
          });
        }

        const submission = {
          id: makeId('sub'),
          submissionCode: `SUB-${Date.now().toString().slice(-6)}`,
          clientId: clientRecord.id,
          projectId: project.id,
          invoiceId: invoice?.id || '',
          installmentNumber: body.installmentNumber ? Number(body.installmentNumber) : undefined,
          expectedAmount: toMoney(invoice?.remainingBalance ?? body.expectedAmount ?? submittedAmount),
          currency: project.currency || 'INR',
          screenshotName,
          screenshotData,
          screenshotType,
          ocrExtracted: {
            amount: ocr.amount ? toMoney(ocr.amount) : null,
            utr: ocr.utr ? String(ocr.utr).trim() : null,
            date: ocr.date ? String(ocr.date).trim() : null,
            time: ocr.time ? String(ocr.time).trim() : null,
            payerName: ocr.payerName ? String(ocr.payerName).trim() : null,
            payerUpiId: ocr.payerUpiId ? String(ocr.payerUpiId).trim() : null,
            payeeName: ocr.payeeName ? String(ocr.payeeName).trim() : null,
            paymentStatus: ocr.paymentStatus ? String(ocr.paymentStatus).trim() : null,
          },
          utr,
          submittedAmount,
          status: 'Pending Verification',
          rejectionReason: '',
          isDuplicateUtr: false,
          verifiedBy: '',
          verifiedAt: '',
          createdAt: new Date().toISOString(),
        };

        db.paymentSubmissions.unshift(submission);

        if (invoice && invoice.status !== 'Paid') {
          invoice.status = 'Pending Verification';
        }
        if (submission.installmentNumber && project.emi?.schedule) {
          const row = project.emi.schedule.find(
            (r) => r.installmentNumber === submission.installmentNumber
          );
          if (row && row.status !== 'Paid') row.status = 'Pending Verification';
        }

        appendAuditLog(
          db,
          clientRecord.email,
          'PAYMENT_PROOF_SUBMITTED',
          'payment_submission',
          `${submission.submissionCode}: Expected ${submission.currency} ${submission.expectedAmount}, UTR: ${utr || 'Manual Review'}`
        );
        writeDb(db);
        return sendJson(res, 201, { ok: true, submission });
      }

      // ── Client Asset Upload ──
      const docMatch = pathname.match(/^\/api\/client\/projects\/([^/]+)\/documents$/);
      if (docMatch && req.method === 'POST') {
        const projectId = decodeURIComponent(docMatch[1]);
        const project = db.projects.find((p) => p.id === projectId && p.clientId === clientRecord.id);
        if (!project) return sendJson(res, 404, { ok: false, error: 'Project not found.' });

        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const dataUrl = String(body.dataUrl || '');
        if (!name || !dataUrl || !isSafeDocumentDataUrl(dataUrl)) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Invalid or unsupported file type (HTML/SVG/executables are blocked; max 5MB).',
          });
        }

        const doc = {
          id: makeId('doc'),
          name,
          category: 'Client Asset',
          uploadedBy: 'client',
          clientVisible: true,
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };
        project.documents = [doc, ...(project.documents || [])];
        appendAuditLog(db, clientRecord.email, 'CLIENT_DOC_UPLOAD', 'document', `${project.title}: ${name}`);
        writeDb(db);
        return sendJson(res, 201, { ok: true, document: doc });
      }

      // ── Mark Client Notifications Read ──
      if (pathname === '/api/client/notifications/read' && req.method === 'PATCH') {
        for (const n of db.notifications) {
          if (n.clientId === clientRecord.id || n.clientEmail === clientRecord.email.toLowerCase()) {
            n.read = true;
          }
        }
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { ok: false, error: 'Client endpoint not found.' });
    }

    // ════════════════════════════════════════════════════════════════
    // 6. PROTECTED ADMIN ENDPOINTS (/api/admin/*)
    // ════════════════════════════════════════════════════════════════
    if (pathname.startsWith('/api/admin/')) {
      const db = syncEnvAdmin(readDb());
      const admin = getVerifiedAdmin(req, db);
      if (!admin) {
        return sendJson(res, 401, { ok: false, error: 'Admin authentication required.' });
      }

      if (pathname === '/api/admin/bootstrap' && req.method === 'GET') {
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      // ── CLIENT ACCESS CODES (WhatsApp Deal Codes for Client Portal Login) ──
      if (pathname === '/api/admin/client-codes' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const code = normalizeClientCode(body.code);
        if (!/^[A-Z0-9_-]{4,32}$/.test(code)) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Client Code must be 4–32 letters, numbers, or hyphens (e.g. ORN-8K4P-9X2M).',
          });
        }
        if (db.clientCodes.some((c) => normalizeClientCode(c.code) === code)) {
          return sendJson(res, 409, {
            ok: false,
            error: 'This Client Code is already saved for another client. Please use a unique code.',
          });
        }

        let clientId = String(body.clientId || '').trim();
        let client = clientId ? db.clients.find((c) => c.id === clientId) : null;

        if (!client && body.newClient && String(body.newClient.name || '').trim()) {
          const ncName = String(body.newClient.name).trim();
          const ncEmail = String(body.newClient.email || '').trim().toLowerCase();
          const ncPhone = String(body.newClient.phone || '').trim();
          const ncCompany = String(body.newClient.company || '').trim();
          client = {
            id: makeId('cli'),
            name: ncName,
            email: ncEmail,
            phone: ncPhone,
            company: ncCompany,
            country: 'India',
            timezone: 'Asia/Kolkata (IST)',
            status: 'Active',
            notes: 'Created via Client Codes panel',
            createdAt: new Date().toISOString(),
          };
          db.clients.unshift(client);
          clientId = client.id;
        }

        if (!client) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Please select an existing client or enter a new client name.',
          });
        }

        const codeEntry = {
          id: makeId('ccode'),
          code,
          clientId: client.id,
          clientName: client.name,
          clientEmail: client.email || '',
          clientPhone: client.phone || '',
          projectId: String(body.projectId || '').trim(),
          notes: String(body.notes || '').trim(),
          active: body.active !== false,
          usedCount: 0,
          lastUsedAt: '',
          createdAt: new Date().toISOString(),
        };

        db.clientCodes.unshift(codeEntry);
        appendAuditLog(
          db,
          admin.email,
          'CREATE',
          'client_code',
          `Issued Client Code ${codeEntry.code} for ${client.name}`
        );
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/client-codes/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/client-codes/'.length));
        const idx = db.clientCodes.findIndex((c) => c.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Client Code not found.' });

        if (req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const existing = db.clientCodes[idx];
          const updated = { ...existing };

          if (body.code !== undefined) {
            const nextCode = normalizeClientCode(body.code);
            if (!/^[A-Z0-9_-]{4,32}$/.test(nextCode)) {
              return sendJson(res, 400, {
                ok: false,
                error: 'Client Code must be 4–32 letters, numbers, or hyphens.',
              });
            }
            if (db.clientCodes.some((c, i) => i !== idx && normalizeClientCode(c.code) === nextCode)) {
              return sendJson(res, 409, {
                ok: false,
                error: 'That Client Code is already assigned to another entry.',
              });
            }
            updated.code = nextCode;
          }

          if (typeof body.active === 'boolean') {
            updated.active = body.active;
          }
          if (body.projectId !== undefined) {
            updated.projectId = String(body.projectId || '').trim();
          }
          if (body.notes !== undefined) {
            updated.notes = String(body.notes || '').trim();
          }
          if (body.clientId !== undefined) {
            const nextClient = db.clients.find((c) => c.id === String(body.clientId));
            if (nextClient) {
              updated.clientId = nextClient.id;
              updated.clientName = nextClient.name;
              updated.clientEmail = nextClient.email || '';
              updated.clientPhone = nextClient.phone || '';
            }
          }

          db.clientCodes[idx] = updated;
          appendAuditLog(
            db,
            admin.email,
            'UPDATE',
            'client_code',
            `Updated Client Code ${updated.code} (${updated.clientName}) — ${updated.active ? 'Active' : 'Paused'}`
          );
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }

        if (req.method === 'DELETE') {
          const removed = db.clientCodes[idx];
          db.clientCodes.splice(idx, 1);
          appendAuditLog(
            db,
            admin.email,
            'DELETE',
            'client_code',
            `Deleted Client Code ${removed.code} (${removed.clientName})`
          );
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      // ── CLIENTS (With Optional Portal Credentials Invite) ──
      if (pathname === '/api/admin/clients' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        if (!name) return sendJson(res, 400, { ok: false, error: 'Client name is required.' });

        const client = {
          id: makeId('cli'),
          name,
          email,
          phone: String(body.phone || '').trim(),
          company: String(body.company || '').trim(),
          country: String(body.country || 'India').trim(),
          timezone: String(body.timezone || 'Asia/Kolkata (IST)').trim(),
          status: String(body.status || 'Active'),
          notes: String(body.notes || '').trim(),
          createdAt: new Date().toISOString(),
        };
        db.clients.unshift(client);

        // Optional portal login password created by admin
        const portalPassword = String(body.portalPassword || '');
        if (email && portalPassword.length >= 6 && !db.clientUsers.some((u) => u.email === email)) {
          db.clientUsers.push({
            id: makeId('cusr'),
            clientId: client.id,
            name: client.name,
            email,
            passwordHash: hashPassword(portalPassword),
            createdAt: new Date().toISOString(),
          });
        }

        appendAuditLog(db, admin.email, 'CREATE', 'client', `Added client ${client.name}`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/clients/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/clients/'.length));
        const idx = db.clients.findIndex((c) => c.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Client not found.' });
        if (req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const safePatch = pickAllowed(body, [
            'name',
            'email',
            'phone',
            'company',
            'country',
            'timezone',
            'status',
            'notes',
          ]);
          db.clients[idx] = { ...db.clients[idx], ...safePatch, id: db.clients[idx].id };
          appendAuditLog(db, admin.email, 'UPDATE', 'client', `Updated client ${db.clients[idx].name}`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
        if (req.method === 'DELETE') {
          const removed = db.clients[idx];
          db.clients.splice(idx, 1);
          appendAuditLog(db, admin.email, 'DELETE', 'client', `Deleted client ${removed.name}`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      // ── LEADS ──
      if (pathname === '/api/admin/leads' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        if (!name) return sendJson(res, 400, { ok: false, error: 'Lead name is required.' });
        db.leads.unshift({
          id: makeId('lead'),
          name,
          business: String(body.business || '').trim(),
          email: String(body.email || '').trim().toLowerCase(),
          phone: String(body.phone || '').trim(),
          country: String(body.country || 'India').trim(),
          serviceInterested: String(body.serviceInterested || 'Business Website').trim(),
          estimatedBudget: String(body.estimatedBudget || '').trim(),
          requirements: String(body.requirements || '').trim(),
          source: String(body.source || 'Website').trim(),
          stage: String(body.stage || 'New'),
          followUpDate: String(body.followUpDate || ''),
          notes: String(body.notes || '').trim(),
          createdAt: new Date().toISOString(),
        });
        appendAuditLog(db, admin.email, 'CREATE', 'lead', `Added lead ${name}`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/leads/') && pathname.endsWith('/convert') && req.method === 'POST') {
        const id = decodeURIComponent(pathname.slice('/api/admin/leads/'.length, -'/convert'.length));
        const lead = db.leads.find((l) => l.id === id);
        if (!lead) return sendJson(res, 404, { ok: false, error: 'Lead not found.' });
        lead.stage = 'Converted';
        if (!db.clients.some((c) => lead.email && c.email.toLowerCase() === lead.email.toLowerCase())) {
          db.clients.unshift({
            id: makeId('cli'),
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            company: lead.business,
            country: lead.country || 'India',
            timezone: 'Asia/Kolkata (IST)',
            status: 'Active',
            notes: `Converted from lead (${lead.source}). ${lead.notes || ''}`.trim(),
            createdAt: new Date().toISOString(),
          });
        }
        appendAuditLog(db, admin.email, 'CONVERT_LEAD', 'lead', `Converted ${lead.name} to client`);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/leads/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/leads/'.length));
        const idx = db.leads.findIndex((l) => l.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Lead not found.' });
        if (req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const safePatch = pickAllowed(body, [
            'name',
            'business',
            'email',
            'phone',
            'country',
            'serviceInterested',
            'estimatedBudget',
            'requirements',
            'source',
            'stage',
            'followUpDate',
            'notes',
          ]);
          db.leads[idx] = { ...db.leads[idx], ...safePatch, id: db.leads[idx].id };
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
        if (req.method === 'DELETE') {
          db.leads.splice(idx, 1);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      // ── PROJECT DEVELOPMENT (Full Lifecycle, Stages, Milestones, EMI, Documents) ──
      if (pathname === '/api/admin/projects' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        if (!title) return sendJson(res, 400, { ok: false, error: 'Project name is required.' });

        let clientId = String(body.clientId || '').trim();
        let inlineClientCode = '';
        // Inline client creation + portal invite if admin creates new client right from project form
        if (!clientId && body.newClient?.name) {
          const ncEmail = String(body.newClient.email || '').trim().toLowerCase();
          const newClient = {
            id: makeId('cli'),
            name: String(body.newClient.name).trim(),
            email: ncEmail,
            phone: String(body.newClient.phone || '').trim(),
            company: String(body.newClient.company || '').trim(),
            country: String(body.newClient.country || 'India').trim(),
            timezone: 'Asia/Kolkata (IST)',
            status: 'Active',
            notes: 'Created during project setup',
            createdAt: new Date().toISOString(),
          };
          db.clients.unshift(newClient);
          clientId = newClient.id;
          inlineClientCode = normalizeClientCode(body.newClient.clientCode || body.newClient.portalPassword || '');
        }

        const seq = String(db.projects.length + 1).padStart(3, '0');
        const stages =
          Array.isArray(body.stages) && body.stages.length > 0
            ? body.stages
            : createDefaultStages();

        const quotationAmount = toMoney(body.quotationAmount);
        const advanceRequired = toMoney(body.advanceRequired);

        let emiConfig = null;
        if (body.emi?.enabled) {
          const calc = calculateEmiSchedule({
            projectValue: toMoney(body.emi.eligibleAmount || quotationAmount),
            advancePayment: toMoney(body.emi.minAdvance ?? advanceRequired),
            monthlyInterestRatePercent: body.emi.monthlyInterestRate ?? 2,
            installmentsCount: body.emi.installmentsCount || 6,
            firstInstallmentDate: body.emi.firstInstallmentDate || '',
            monthlyDueDay: body.emi.monthlyDueDay || 5,
          });
          emiConfig = {
            enabled: true,
            eligibleAmount: calc.projectValue,
            minAdvance: calc.advancePayment,
            monthlyInterestRate: calc.monthlyInterestRatePercent,
            installmentsCount: calc.installmentsCount,
            firstInstallmentDate: body.emi.firstInstallmentDate || new Date().toISOString().slice(0, 10),
            monthlyDueDay: Number(body.emi.monthlyDueDay) || 5,
            terms: String(body.emi.terms || 'Reducing-balance EMI at 2% per month.'),
            acceptedByClient: false,
            earlyRepaymentRequests: [],
            ...calc,
          };
        }

        const project = {
          id: makeId('prj'),
          projectCode: `ORN-PRJ-${seq}`,
          clientId,
          title,
          category: String(body.category || 'Business Website').trim(),
          description: String(body.description || '').trim(),
          clientDescription: String(body.clientDescription || body.description || '').trim(),
          scope: String(body.scope || '').trim(),
          quotationAmount,
          approvedChangeOrders: toMoney(body.approvedChangeOrders),
          credits: toMoney(body.credits),
          advanceRequired,
          paymentTerms: String(body.paymentTerms || '50% advance, 50% on delivery').trim(),
          assignedTeam: String(body.assignedTeam || 'Orion Core Team').trim(),
          internalNotes: String(body.internalNotes || '').trim(),
          currency: String(body.currency || db.settings.defaultCurrency || 'INR'),
          startDate: String(body.startDate || new Date().toISOString().slice(0, 10)),
          deliveryDate: String(body.deliveryDate || ''),
          status: String(body.status || 'In Progress'),
          paymentMode: 'advance_balance',
          emi: emiConfig,
          stages,
          milestones: Array.isArray(body.milestones) ? body.milestones : [],
          tasks: Array.isArray(body.tasks) ? body.tasks : [],
          deliveryLinks: Array.isArray(body.deliveryLinks) ? body.deliveryLinks : [],
          documents: Array.isArray(body.documents) ? body.documents : [],
          createdAt: new Date().toISOString(),
        };
        project.progress = computeProjectProgress(project);

        db.projects.unshift(project);

        const clientObj = db.clients.find((c) => c.id === clientId);
        if (
          clientObj &&
          inlineClientCode &&
          /^[A-Z0-9_-]{4,32}$/.test(inlineClientCode) &&
          !db.clientCodes.some((c) => normalizeClientCode(c.code) === inlineClientCode)
        ) {
          db.clientCodes.unshift({
            id: makeId('ccode'),
            code: inlineClientCode,
            clientId: clientObj.id,
            clientName: clientObj.name,
            clientEmail: clientObj.email || '',
            clientPhone: clientObj.phone || '',
            projectId: project.id,
            notes: `Created with project ${project.projectCode}`,
            active: true,
            usedCount: 0,
            lastUsedAt: '',
            createdAt: new Date().toISOString(),
          });
        }
        if (clientObj) {
          pushClientNotification(db, {
            clientId: clientObj.id,
            clientEmail: clientObj.email,
            projectId: project.id,
            title: 'New Project Created',
            message: `Your project "${project.title}" (${project.projectCode}) is now live in your Orion Client Portal.`,
            type: 'project',
          });
        }

        appendAuditLog(db, admin.email, 'CREATE', 'project', `Created project ${project.projectCode}: "${project.title}"`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      // ── Update Project EMI Configuration / Approve Early Repayment ──
      if (pathname.startsWith('/api/admin/projects/') && pathname.endsWith('/emi') && req.method === 'PATCH') {
        const id = decodeURIComponent(pathname.slice('/api/admin/projects/'.length, -'/emi'.length));
        const project = db.projects.find((p) => p.id === id);
        if (!project) return sendJson(res, 404, { ok: false, error: 'Project not found.' });

        const body = await readJsonBody(req);
        if (!body.enabled) {
          project.emi = { ...(project.emi || {}), enabled: false };
        } else {
          const calc = calculateEmiSchedule({
            projectValue: toMoney(body.eligibleAmount || project.quotationAmount),
            advancePayment: toMoney(body.minAdvance ?? project.advanceRequired ?? 0),
            monthlyInterestRatePercent: body.monthlyInterestRate ?? 2,
            installmentsCount: body.installmentsCount || 6,
            firstInstallmentDate: body.firstInstallmentDate || new Date().toISOString().slice(0, 10),
            monthlyDueDay: Number(body.monthlyDueDay) || 5,
            existingSchedule: project.emi?.schedule || [],
          });
          project.emi = {
            ...(project.emi || {}),
            enabled: true,
            eligibleAmount: calc.projectValue,
            minAdvance: calc.advancePayment,
            monthlyInterestRate: calc.monthlyInterestRatePercent,
            installmentsCount: calc.installmentsCount,
            firstInstallmentDate: body.firstInstallmentDate || new Date().toISOString().slice(0, 10),
            monthlyDueDay: Number(body.monthlyDueDay) || 5,
            terms: String(body.terms || 'Reducing-balance EMI at 2% per month.'),
            earlyRepaymentRequests: project.emi?.earlyRepaymentRequests || [],
            ...calc,
          };
        }

        appendAuditLog(db, admin.email, 'EMI_CONFIG', 'project', `Updated EMI config for ${project.title}`);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/projects/') && pathname.endsWith('/early-repayment') && req.method === 'PATCH') {
        const id = decodeURIComponent(
          pathname.slice('/api/admin/projects/'.length, -'/early-repayment'.length)
        );
        const project = db.projects.find((p) => p.id === id);
        if (!project || !project.emi) return sendJson(res, 404, { ok: false, error: 'EMI not found.' });
        const body = await readJsonBody(req);
        const reqRow = (project.emi.earlyRepaymentRequests || []).find((r) => r.id === body.requestId);
        if (!reqRow) return sendJson(res, 404, { ok: false, error: 'Request not found.' });
        reqRow.status = body.status === 'Approved' ? 'Approved' : 'Rejected';
        reqRow.resolvedAt = new Date().toISOString();

        const clientObj = db.clients.find((c) => c.id === project.clientId);
        if (clientObj) {
          pushClientNotification(db, {
            clientId: clientObj.id,
            clientEmail: clientObj.email,
            projectId: project.id,
            title: `Early Repayment ${reqRow.status}`,
            message: `Your ${reqRow.type.replace('_', ' ')} request for "${project.title}" has been ${reqRow.status.toLowerCase()}.`,
            type: 'payment',
          });
        }
        appendAuditLog(db, admin.email, 'EARLY_REPAYMENT_DECISION', 'emi', `${project.title}: ${reqRow.status}`);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/projects/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/projects/'.length));
        const idx = db.projects.findIndex((p) => p.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Project not found.' });

        if (req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const cur = db.projects[idx];
          const prevStatus = cur.status;
          const prevStages = cur.stages || [];
          const prevDocsCount = (cur.documents || []).length;

          const safePatch = pickAllowed(body, [
            'clientId',
            'title',
            'category',
            'description',
            'clientDescription',
            'scope',
            'quotationAmount',
            'approvedChangeOrders',
            'credits',
            'advanceRequired',
            'paymentTerms',
            'assignedTeam',
            'internalNotes',
            'currency',
            'startDate',
            'deliveryDate',
            'status',
            'stages',
            'milestones',
            'tasks',
            'deliveryLinks',
            'documents',
          ]);

          const updated = {
            ...cur,
            ...safePatch,
            id: cur.id,
            quotationAmount: body.quotationAmount !== undefined ? toMoney(body.quotationAmount) : cur.quotationAmount,
            approvedChangeOrders: body.approvedChangeOrders !== undefined ? toMoney(body.approvedChangeOrders) : cur.approvedChangeOrders,
            credits: body.credits !== undefined ? toMoney(body.credits) : cur.credits,
            advanceRequired: body.advanceRequired !== undefined ? toMoney(body.advanceRequired) : cur.advanceRequired,
          };
          updated.progress = computeProjectProgress(updated);
          db.projects[idx] = updated;

          // Automatic client notifications on key project events
          const clientObj = db.clients.find((c) => c.id === updated.clientId);
          if (clientObj) {
            if (prevStatus !== 'Completed' && updated.status === 'Completed') {
              pushClientNotification(db, {
                clientId: clientObj.id,
                clientEmail: clientObj.email,
                projectId: updated.id,
                title: 'Project Completed',
                message: `Congratulations! "${updated.title}" is now marked Completed. Access your final deliverables in Documents.`,
                type: 'success',
              });
            }
            if (Array.isArray(body.stages)) {
              for (const st of body.stages) {
                const old = prevStages.find((o) => o.id === st.id);
                if (old && old.status !== 'Completed' && st.status === 'Completed') {
                  pushClientNotification(db, {
                    clientId: clientObj.id,
                    clientEmail: clientObj.email,
                    projectId: updated.id,
                    title: 'Stage Completed',
                    message: `"${st.name}" is now completed on ${updated.title}.`,
                    type: 'stage',
                  });
                }
                if (old && old.status !== 'Requires Client Action' && st.status === 'Requires Client Action') {
                  pushClientNotification(db, {
                    clientId: clientObj.id,
                    clientEmail: clientObj.email,
                    projectId: updated.id,
                    title: 'Client Approval Required',
                    message: `Please review and approve "${st.name}" in your Project Journey timeline.`,
                    type: 'approval',
                  });
                }
              }
            }
            if (Array.isArray(body.documents) && body.documents.length > prevDocsCount) {
              pushClientNotification(db, {
                clientId: clientObj.id,
                clientEmail: clientObj.email,
                projectId: updated.id,
                title: 'New Project Document Uploaded',
                message: `A new document has been uploaded to "${updated.title}".`,
                type: 'document',
              });
            }
          }

          appendAuditLog(db, admin.email, 'UPDATE', 'project', `Updated project "${updated.title}" (${updated.progress}%)`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }

        if (req.method === 'DELETE') {
          const removed = db.projects[idx];
          db.projects.splice(idx, 1);
          appendAuditLog(db, admin.email, 'DELETE', 'project', `Deleted project "${removed.title}"`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      // ── PAYMENT SETTINGS (/api/admin/payment-settings) ──
      if (pathname === '/api/admin/payment-settings' && req.method === 'PATCH') {
        const body = await readJsonBody(req);
        db.paymentSettings = {
          ...db.paymentSettings,
          recipientName: body.recipientName !== undefined ? String(body.recipientName).trim() : db.paymentSettings.recipientName,
          upiId: body.upiId !== undefined ? String(body.upiId).trim() : db.paymentSettings.upiId,
          qrImageUrl: body.qrImageUrl !== undefined ? String(body.qrImageUrl).trim() : db.paymentSettings.qrImageUrl,
          bankDisplayInfo: body.bankDisplayInfo !== undefined ? String(body.bankDisplayInfo).trim() : db.paymentSettings.bankDisplayInfo,
          instructions: body.instructions !== undefined ? String(body.instructions).trim() : db.paymentSettings.instructions,
          updatedAt: new Date().toISOString(),
        };
        appendAuditLog(db, admin.email, 'UPDATE_PAYMENT_SETTINGS', 'payment_settings', `Updated UPI recipient/QR config`);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      // ── INVOICES (/api/admin/invoices) ──
      if (pathname === '/api/admin/invoices' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const project = db.projects.find((p) => p.id === body.projectId);
        if (!project) return sendJson(res, 400, { ok: false, error: 'Please select a valid project.' });

        const ledgers = computeProjectLedgers(db);
        const ledger = ledgers.find((l) => l.projectId === project.id);
        const previousPayments = toMoney(ledger?.netCollected || 0);
        const amountDue = toMoney(body.amountDue);
        if (amountDue <= 0) return sendJson(res, 400, { ok: false, error: 'Current amount due must be greater than 0.' });

        const seq = String(db.invoices.length + 1).padStart(4, '0');
        const invoice = {
          id: makeId('inv'),
          invoiceNumber: `${db.settings.invoicePrefix || 'ORN'}-INV-${seq}`,
          clientId: project.clientId,
          projectId: project.id,
          installmentNumber: body.installmentNumber ? Number(body.installmentNumber) : undefined,
          invoiceDate: String(body.invoiceDate || new Date().toISOString().slice(0, 10)),
          dueDate: String(body.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)),
          totalQuotation: toMoney(project.quotationAmount),
          advanceAmount: toMoney(project.advanceRequired || 0),
          previousPayments,
          amountDue,
          paidAmount: 0,
          remainingBalance: amountDue,
          currency: project.currency || 'INR',
          description: String(body.description || `Project payment for ${project.title}`).trim(),
          status: 'Unpaid',
          createdAt: new Date().toISOString(),
        };

        db.invoices.unshift(invoice);

        // Link to EMI installment if applicable
        if (invoice.installmentNumber && project.emi?.schedule) {
          const row = project.emi.schedule.find((r) => r.installmentNumber === invoice.installmentNumber);
          if (row) row.invoiceId = invoice.id;
        }

        const clientObj = db.clients.find((c) => c.id === project.clientId);
        if (clientObj) {
          pushClientNotification(db, {
            clientId: clientObj.id,
            clientEmail: clientObj.email,
            projectId: project.id,
            title: `New Invoice ${invoice.invoiceNumber}`,
            message: `Invoice for ${invoice.currency} ${invoice.amountDue} (${invoice.description}) is ready in your Payments section.`,
            type: 'invoice',
          });
        }

        appendAuditLog(db, admin.email, 'CREATE_INVOICE', 'invoice', `${invoice.invoiceNumber}: ${invoice.currency} ${invoice.amountDue}`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/invoices/') && req.method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/admin/invoices/'.length));
        db.invoices = db.invoices.filter((i) => i.id !== id);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      // ── ADMIN PAYMENT VERIFICATION (/api/admin/payment-submissions/*) ──
      const subActionMatch = pathname.match(/^\/api\/admin\/payment-submissions\/([^/]+)\/(edit|approve|reject|resubmit)$/);
      if (subActionMatch && req.method === 'POST') {
        const subId = decodeURIComponent(subActionMatch[1]);
        const action = subActionMatch[2];
        const sub = db.paymentSubmissions.find((s) => s.id === subId);
        if (!sub) return sendJson(res, 404, { ok: false, error: 'Payment submission not found.' });

        const body = await readJsonBody(req);
        const clientObj = db.clients.find((c) => c.id === sub.clientId);
        const projectObj = db.projects.find((p) => p.id === sub.projectId);
        const invoiceObj = db.invoices.find((i) => i.id === sub.invoiceId);

        if (action === 'edit') {
          sub.utr = body.utr !== undefined ? String(body.utr).trim() : sub.utr;
          sub.submittedAmount = body.submittedAmount !== undefined ? toMoney(body.submittedAmount) : sub.submittedAmount;
          sub.ocrExtracted = { ...sub.ocrExtracted, ...(body.ocrExtracted || {}) };
          sub.status = 'Under Review';
          appendAuditLog(db, admin.email, 'EDIT_OCR_SUBMISSION', 'payment_submission', `Edited extracted details on ${sub.submissionCode}`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }

        if (action === 'approve') {
          if (sub.status === 'Approved') {
            return sendJson(res, 409, { ok: false, error: 'This payment submission is already approved.' });
          }
          const finalUtr = String(body.utr || sub.utr || '').trim();
          const finalAmount = toMoney(body.approvedAmount ?? sub.submittedAmount ?? sub.expectedAmount ?? 0);
          if (finalAmount < 0) {
            return sendJson(res, 400, { ok: false, error: 'Approved amount cannot be negative.' });
          }
          if (finalUtr && isDuplicateUtr(db, finalUtr, sub.id)) {
            return sendJson(res, 409, {
              ok: false,
              error: `Duplicate UTR "${finalUtr}" detected! This transaction was already credited.`,
            });
          }

          const nowIso = new Date().toISOString();
          sub.utr = finalUtr;
          sub.submittedAmount = finalAmount;
          sub.status = 'Approved';
          sub.rejectionReason = '';
          sub.verifiedBy = admin.email;
          sub.verifiedAt = nowIso;

          // Create immutable verified payment ledger record
          const payment = {
            id: makeId('pay'),
            transactionId: `TXN-${Date.now().toString().slice(-6)}`,
            clientId: sub.clientId,
            projectId: sub.projectId,
            invoiceId: sub.invoiceId,
            amount: finalAmount,
            currency: sub.currency || 'INR',
            date: sub.ocrExtracted?.date || nowIso.slice(0, 10),
            method: 'UPI',
            reference: finalUtr,
            payerName: sub.ocrExtracted?.payerName || '',
            receiptName: sub.screenshotName,
            receiptData: sub.screenshotData,
            paymentKind: sub.installmentNumber ? 'milestone' : 'advance',
            status: 'Verified',
            submittedBy: 'client',
            gatewayProvider: 'manual',
            notes: `Verified manually by ${admin.email} from submission ${sub.submissionCode}`,
            verifiedBy: admin.email,
            verifiedAt: nowIso,
            createdAt: nowIso,
          };
          db.payments.unshift(payment);

          // Update invoice paid & remaining balance
          if (invoiceObj) {
            invoiceObj.paidAmount = toMoney((invoiceObj.paidAmount || 0) + finalAmount);
            invoiceObj.remainingBalance = toMoney(Math.max(0, invoiceObj.amountDue - invoiceObj.paidAmount));
            invoiceObj.status = invoiceObj.remainingBalance <= 0 ? 'Paid' : 'Partially Paid';
          }

          // Update EMI schedule installment if tied to EMI
          if (sub.installmentNumber && projectObj?.emi?.schedule) {
            const inst = projectObj.emi.schedule.find((r) => r.installmentNumber === sub.installmentNumber);
            if (inst) {
              inst.paidAmount = toMoney((inst.paidAmount || 0) + finalAmount);
              inst.status = inst.paidAmount >= inst.totalInstallment ? 'Paid' : 'Partially Paid';
            }
          }

          if (clientObj) {
            pushClientNotification(db, {
              clientId: clientObj.id,
              clientEmail: clientObj.email,
              projectId: sub.projectId,
              title: 'Payment Approved & Receipt Ready',
              message: `Your payment of ${payment.currency} ${payment.amount} (Ref: ${finalUtr || payment.transactionId}) has been verified.`,
              type: 'payment',
            });
          }

          appendAuditLog(
            db,
            admin.email,
            'APPROVE_PAYMENT',
            'payment_submission',
            `Approved ${sub.submissionCode} → ${payment.transactionId} (${payment.currency} ${payment.amount}, UTR: ${finalUtr || 'N/A'})`
          );
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }

        if (action === 'reject' || action === 'resubmit') {
          const reason = String(body.reason || '').trim() || 'Could not verify credit in bank account.';
          sub.status = action === 'reject' ? 'Rejected' : 'Requires Resubmission';
          sub.rejectionReason = reason;
          sub.verifiedBy = admin.email;
          sub.verifiedAt = new Date().toISOString();

          if (invoiceObj && invoiceObj.status === 'Pending Verification') {
            invoiceObj.status = invoiceObj.paidAmount > 0 ? 'Partially Paid' : 'Unpaid';
          }

          if (clientObj) {
            pushClientNotification(db, {
              clientId: clientObj.id,
              clientEmail: clientObj.email,
              projectId: sub.projectId,
              title: action === 'reject' ? 'Payment Rejected' : 'New Payment Screenshot Requested',
              message: `Submission ${sub.submissionCode}: ${reason}`,
              type: 'warning',
            });
          }

          appendAuditLog(db, admin.email, action === 'reject' ? 'REJECT_PAYMENT' : 'REQUEST_RESUBMIT', 'payment_submission', `${sub.submissionCode}: ${reason}`);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      // ── WALLET LEDGER (/api/admin/wallet) ──
      if (pathname === '/api/admin/wallet' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const amount = toMoney(body.amount);
        const type = body.type === 'debit' ? 'debit' : 'credit';
        const description = String(body.description || '').trim();
        if (amount <= 0 || !description) {
          return sendJson(res, 400, { ok: false, error: 'Amount (>0) and description are required.' });
        }

        const entry = {
          id: makeId('wlt'),
          type,
          category: String(body.category || (type === 'credit' ? 'Client Allocation' : 'Operational')).trim(),
          clientId: String(body.clientId || ''),
          projectId: String(body.projectId || ''),
          paymentId: String(body.paymentId || ''),
          amount,
          currency: String(body.currency || db.settings.defaultCurrency || 'INR'),
          description,
          recordedBy: admin.email,
          createdAt: new Date().toISOString(),
        };

        db.walletLedger.unshift(entry);
        appendAuditLog(db, admin.email, `WALLET_${type.toUpperCase()}`, 'wallet', `${entry.currency} ${amount} — ${description}`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      // ── MANUAL PAYMENTS (Existing Direct Recording) ──
      if (pathname === '/api/admin/payments' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const amount = toMoney(body.amount);
        const transactionId = String(body.transactionId || `TXN-${Date.now().toString().slice(-6)}`).trim();
        const reference = String(body.reference || '').trim();
        const projectId = String(body.projectId || '').trim();
        const manualProjectTitle = String(body.manualProjectTitle || '').trim();
        const manualClientName = String(body.manualClientName || '').trim();

        if (amount <= 0) return sendJson(res, 400, { ok: false, error: 'Amount must be greater than 0.' });
        if (!projectId && !manualProjectTitle && !manualClientName) {
          return sendJson(res, 400, { ok: false, error: 'Select a project or enter a manual client/project name.' });
        }
        const dup = db.payments.some(
          (p) =>
            p.transactionId.toLowerCase() === transactionId.toLowerCase() ||
            (reference && p.reference && p.reference.toLowerCase() === reference.toLowerCase())
        );
        if (dup) return sendJson(res, 409, { ok: false, error: 'Duplicate transaction ID or reference.' });
        const project = projectId ? db.projects.find((p) => p.id === projectId) : null;
        const payment = {
          id: makeId('pay'),
          transactionId,
          clientId: String(body.clientId || project?.clientId || ''),
          projectId,
          manualClientName,
          manualProjectTitle,
          payerName: String(body.payerName || '').trim(),
          amount,
          currency: String(body.currency || project?.currency || db.settings.defaultCurrency || 'INR'),
          date: String(body.date || new Date().toISOString().slice(0, 10)),
          method: String(body.method || 'UPI'),
          reference,
          receiptName: String(body.receiptName || ''),
          receiptData: String(body.receiptData || ''),
          paymentKind: String(body.paymentKind || 'advance'),
          status: String(body.status || 'Pending Verification'),
          submittedBy: 'admin',
          gatewayProvider: 'manual',
          notes: String(body.notes || '').trim(),
          createdAt: new Date().toISOString(),
        };
        db.payments.unshift(payment);
        appendAuditLog(db, admin.email, 'RECORD_PAYMENT', 'payment', `${payment.transactionId}: ${payment.currency} ${payment.amount}`);
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/payments/') && pathname.endsWith('/status') && req.method === 'PATCH') {
        const id = decodeURIComponent(pathname.slice('/api/admin/payments/'.length, -'/status'.length));
        const payment = db.payments.find((p) => p.id === id);
        if (!payment) return sendJson(res, 404, { ok: false, error: 'Payment not found.' });
        const body = await readJsonBody(req);
        const allowed = new Set(['Pending Verification', 'Verified', 'Rejected', 'Refunded']);
        if (!allowed.has(body.status)) return sendJson(res, 400, { ok: false, error: 'Invalid status.' });
        const prev = payment.status;
        payment.status = body.status;
        if (body.status === 'Verified') {
          payment.verifiedAt = new Date().toISOString();
          payment.verifiedBy = admin.email;
        }
        appendAuditLog(db, admin.email, 'PAYMENT_STATUS', 'payment', `${payment.transactionId}: ${prev} → ${payment.status}`);
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      // ── BANK RECONCILIATION ──
      if (pathname === '/api/admin/reconciliation' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const rows = Array.isArray(body.rows) ? body.rows : [];
        if (rows.length === 0) return sendJson(res, 400, { ok: false, error: 'No rows provided.' });
        const inserted = rows.map((r) => ({
          id: makeId('bnk'),
          date: String(r.date || ''),
          description: String(r.description || '').trim(),
          reference: String(r.reference || '').trim(),
          amount: toMoney(r.amount),
          type: r.type === 'debit' ? 'debit' : 'credit',
          matchedRecordType: null,
          matchedRecordId: null,
          reconciled: false,
          uploadedAt: new Date().toISOString(),
        }));
        db.bankStatements = [...inserted, ...db.bankStatements];
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/reconciliation/') && pathname.endsWith('/match') && req.method === 'PATCH') {
        const id = decodeURIComponent(pathname.slice('/api/admin/reconciliation/'.length, -'/match'.length));
        const row = db.bankStatements.find((r) => r.id === id);
        if (!row) return sendJson(res, 404, { ok: false, error: 'Row not found.' });
        const body = await readJsonBody(req);
        if (!body.matchedRecordId || !body.matchedRecordType) {
          row.matchedRecordId = null;
          row.matchedRecordType = null;
          row.reconciled = false;
        } else {
          row.matchedRecordType = body.matchedRecordType === 'expense' ? 'expense' : 'payment';
          row.matchedRecordId = String(body.matchedRecordId);
          row.reconciled = true;
        }
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      // ── SERVICES, PORTFOLIO, CMS, SETTINGS ──
      if (pathname === '/api/admin/services' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const name = String(body.name || '').trim();
        if (!name) return sendJson(res, 400, { ok: false, error: 'Service name is required.' });
        db.services.unshift({
          id: makeId('srv'),
          name,
          category: String(body.category || 'Web Development').trim(),
          description: String(body.description || '').trim(),
          price: toMoney(body.price),
          currency: String(body.currency || 'INR'),
          deliveryEstimate: String(body.deliveryEstimate || '1–2 Weeks').trim(),
          available: body.available !== false,
          featured: Boolean(body.featured),
          customQuotation: Boolean(body.customQuotation),
        });
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/services/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/services/'.length));
        const idx = db.services.findIndex((s) => s.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Service not found.' });
        if (req.method === 'PATCH') {
          db.services[idx] = { ...db.services[idx], ...(await readJsonBody(req)), id: db.services[idx].id };
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
        if (req.method === 'DELETE') {
          db.services.splice(idx, 1);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      if (pathname === '/api/admin/portfolio' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        if (!title) return sendJson(res, 400, { ok: false, error: 'Title is required.' });
        db.portfolio.unshift({
          id: makeId('pf'),
          title,
          category: String(body.category || 'Business Website').trim(),
          description: String(body.description || '').trim(),
          clientName: String(body.clientName || '').trim(),
          demoUrl: String(body.demoUrl || '').trim(),
          screenshotUrl: String(body.screenshotUrl || '').trim(),
          technologies: Array.isArray(body.technologies) ? body.technologies : [],
          featured: Boolean(body.featured),
          published: body.published !== false,
          createdAt: new Date().toISOString(),
        });
        writeDb(db);
        return sendJson(res, 201, buildBootstrapPayload(db));
      }

      if (pathname.startsWith('/api/admin/portfolio/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/portfolio/'.length));
        const idx = db.portfolio.findIndex((p) => p.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Portfolio item not found.' });
        if (req.method === 'PATCH') {
          db.portfolio[idx] = { ...db.portfolio[idx], ...(await readJsonBody(req)), id: db.portfolio[idx].id };
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
        if (req.method === 'DELETE') {
          db.portfolio.splice(idx, 1);
          writeDb(db);
          return sendJson(res, 200, buildBootstrapPayload(db));
        }
      }

      if (pathname === '/api/admin/cms' && req.method === 'PATCH') {
        db.cms.draft = { ...db.cms.draft, ...(await readJsonBody(req)) };
        db.cms.status = 'draft';
        db.cms.updatedAt = new Date().toISOString();
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname === '/api/admin/cms/publish' && req.method === 'POST') {
        db.cms.published = JSON.parse(JSON.stringify(db.cms.draft));
        db.cms.status = 'published';
        db.cms.updatedAt = new Date().toISOString();
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname === '/api/admin/settings' && req.method === 'PATCH') {
        const body = await readJsonBody(req);
        db.settings = {
          ...db.settings,
          ...body,
          integrations: { ...db.settings.integrations, ...(body.integrations || {}) },
          notifications: { ...db.settings.notifications, ...(body.notifications || {}) },
        };
        writeDb(db);
        return sendJson(res, 200, buildBootstrapPayload(db));
      }

      if (pathname === '/api/admin/change-password' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const currentPassword = String(body.currentPassword || '');
        const newPassword = String(body.newPassword || '');
        if (newPassword.length < 8) return sendJson(res, 400, { ok: false, error: 'New password must be 8+ chars.' });
        const adminRow = db.admins.find((a) => a.email === admin.email);
        if (!adminRow || !verifyPassword(currentPassword, adminRow.passwordHash)) {
          return sendJson(res, 401, { ok: false, error: 'Current password is incorrect.' });
        }
        adminRow.passwordHash = hashPassword(newPassword);
        adminRow.updatedAt = new Date().toISOString();
        appendAuditLog(db, admin.email, 'CHANGE_PASSWORD', 'security', 'Admin password updated');
        writeDb(db);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { ok: false, error: 'Admin endpoint not found.' });
    }

    return sendJson(res, 404, { ok: false, error: 'API route not found.' });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Internal server error.',
    });
  }
}
