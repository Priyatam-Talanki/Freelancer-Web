import crypto from 'node:crypto';

/**
 * Owner-locked salted scrypt credential record (no plaintext password, no backend DB required).
 * Ensures ONLY the Orion owner credentials can sign into /admin on Vercel & locally,
 * even when no persistent database is attached.
 *
 * Optional environment variable overrides:
 *   ORION_ADMIN_EMAIL
 *   ORION_ADMIN_PASSWORD
 *   ORION_SESSION_SECRET
 */
const DEFAULT_OWNER = {
  id: 'admin_1796444943225',
  name: 'Priyatam',
  email: 'talankipriyatam2006@gmail.com',
  passwordHash:
    '9f1f0c954f81a63213509b95d0967d6e:6f203720b3b160c226741514fed80bfdb52f0d2485ddfe9156739dab1d8d9e9d4e2a6b5b78de70272159170bd37663cfb6aabf1051567e3ff3da66304a6e7d35',
  createdAt: '2026-12-05T04:29:03.225Z',
};

export function getOwnerAdmin() {
  const envEmail = String(process.env.ORION_ADMIN_EMAIL || '').trim().toLowerCase();
  const envPass = String(process.env.ORION_ADMIN_PASSWORD || '');
  if (envEmail.length > 3 && envPass.length >= 8) {
    return {
      id: 'admin_env_primary',
      name: 'Orion Admin',
      email: envEmail,
      envPassword: envPass,
      passwordHash: '',
      createdAt: DEFAULT_OWNER.createdAt,
    };
  }
  return {
    ...DEFAULT_OWNER,
    envPassword: '',
  };
}

export function verifyOwnerCredentials(email, password, verifyScryptFn) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPass = String(password || '');
  if (!cleanEmail || !rawPass) return null;

  const owner = getOwnerAdmin();
  if (cleanEmail !== owner.email) return null;

  if (owner.envPassword) {
    const a = crypto.createHash('sha256').update(rawPass).digest();
    const b = crypto.createHash('sha256').update(owner.envPassword).digest();
    if (!crypto.timingSafeEqual(a, b)) return null;
  } else if (!verifyScryptFn(rawPass, owner.passwordHash)) {
    return null;
  }

  return {
    id: owner.id,
    name: owner.name,
    email: owner.email,
    role: 'admin',
    provider: 'admin',
    createdAt: owner.createdAt,
  };
}

export function getStatelessSessionSecret() {
  const envSecret = String(process.env.ORION_SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) return envSecret;
  // Deterministic HMAC secret derived from owner hash so HttpOnly cookies stay valid across Vercel cold starts
  return crypto
    .createHmac('sha256', 'orion_stateless_session_v1')
    .update(`${DEFAULT_OWNER.email}:${DEFAULT_OWNER.passwordHash}`)
    .digest('hex');
}

/**
 * Optional static Client Codes from ORION_CLIENT_CODES env var (comma-separated CODE:ClientName or JSON)
 * so Client Portal codes can also work with zero database.
 */
export function getEnvClientCodes() {
  const raw = String(process.env.ORION_CLIENT_CODES || '').trim();
  if (!raw) return [];
  try {
    if (raw.startsWith('[')) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Fallback to comma-separated format
  }
  return raw
    .split(',')
    .map((part, idx) => {
      const [codePart, namePart] = part.split(':');
      const code = String(codePart || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '');
      if (code.length < 4) return null;
      return {
        id: `env_ccode_${idx}`,
        code,
        clientId: `env_cli_${idx}`,
        clientName: String(namePart || 'Orion Client').trim(),
        clientEmail: '',
        clientPhone: '',
        projectId: '',
        notes: 'Configured via environment',
        active: true,
        usedCount: 0,
        lastUsedAt: '',
        createdAt: DEFAULT_OWNER.createdAt,
      };
    })
    .filter(Boolean);
}
