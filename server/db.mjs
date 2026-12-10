import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const IS_VERCEL = Boolean(process.env.VERCEL);
export const DB_PATH = IS_VERCEL
  ? path.join('/tmp', 'orion-db.json')
  : path.join(__dirname, 'db.json');

export function createDefaultServices() {
  return [
    {
      id: 'srv_launch',
      name: 'Launch Website',
      category: 'Business Websites',
      description: '1–3 clean, mobile-friendly pages with direct WhatsApp inquiry form, basic SEO, and 1 year technical support.',
      price: 5000,
      currency: 'INR',
      deliveryEstimate: '4–6 Days',
      available: true,
      featured: false,
      customQuotation: false,
    },
    {
      id: 'srv_business',
      name: 'Business Website',
      category: 'Business Websites',
      description: '5–7 custom responsive pages, tailored typography & colors, lead capture forms, SEO setup, WhatsApp integration, and 1 year support.',
      price: 8000,
      currency: 'INR',
      deliveryEstimate: '7–10 Days',
      available: true,
      featured: true,
      customQuotation: false,
    },
    {
      id: 'srv_professional',
      name: 'Professional Website',
      category: 'Business Websites',
      description: '8–12 bespoke pages, editorial animations, CMS editing, performance optimization, analytics, and 1 year priority support.',
      price: 15000,
      currency: 'INR',
      deliveryEstimate: '10–14 Days',
      available: true,
      featured: false,
      customQuotation: false,
    },
    {
      id: 'srv_ecommerce',
      name: 'E-Commerce Store',
      category: 'E-commerce Development',
      description: 'Complete online storefront with product catalogue, cart, order workflows, mobile checkout, and admin inventory management.',
      price: 30000,
      currency: 'INR',
      deliveryEstimate: '2–4 Weeks',
      available: true,
      featured: true,
      customQuotation: false,
    },
    {
      id: 'srv_paas',
      name: 'PaaS — Product as a Service',
      category: 'Custom Software',
      description: 'Subscription-based digital product platforms, client portals, automated onboarding, usage tracking, and recurring workflows.',
      price: 50000,
      currency: 'INR',
      deliveryEstimate: '3–6 Weeks',
      available: true,
      featured: true,
      customQuotation: true,
    },
    {
      id: 'srv_custom_app',
      name: 'Custom Web Application',
      category: 'Custom Software',
      description: 'Tailored React/TypeScript web apps, client portals, dashboards, 3D interactive experiences, and backend API integrations.',
      price: 60000,
      currency: 'INR',
      deliveryEstimate: '4–6 Weeks',
      available: true,
      featured: false,
      customQuotation: true,
    },
    {
      id: 'srv_saas',
      name: 'SaaS — Software as a Service',
      category: 'Custom Software',
      description: 'Multi-tenant cloud software with role-based admin & user dashboards, subscriptions, analytics, and scalable architecture.',
      price: 80000,
      currency: 'INR',
      deliveryEstimate: '6–10 Weeks',
      available: true,
      featured: true,
      customQuotation: true,
    },
  ];
}

export function createDefaultPortfolio() {
  return [
    {
      id: 'pf_local_business',
      title: 'Warm Local Business & Service Website',
      category: 'Business Website',
      description: 'Designed for clinics, bakeries, architects, consultants, and family businesses who want a fast, welcoming website that converts visitors into WhatsApp inquiries.',
      clientName: 'Orion Blueprint • Folio I',
      demoUrl: '',
      screenshotUrl: '',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Local SEO'],
      featured: true,
      published: true,
      createdAt: '2026-01-15T00:00:00.000Z',
    },
    {
      id: 'pf_personal_launch',
      title: 'Personal Portfolio & Studio Launchpad',
      category: 'Launch Website',
      description: 'A crisp 1–3 page digital calling card for freelancers, tutors, photographers, writers, and founders.',
      clientName: 'Orion Blueprint • Folio II',
      demoUrl: '',
      screenshotUrl: '',
      technologies: ['React', 'Framer Motion', 'Tailwind CSS'],
      featured: false,
      published: true,
      createdAt: '2026-01-20T00:00:00.000Z',
    },
    {
      id: 'pf_boutique_store',
      title: 'Boutique Online Storefront & Catalogue',
      category: 'E-Commerce Store',
      description: 'Clean product galleries, fast mobile browsing, direct UPI/WhatsApp ordering, and intuitive admin controls.',
      clientName: 'Orion Blueprint • Folio III',
      demoUrl: '',
      screenshotUrl: '',
      technologies: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
      featured: true,
      published: true,
      createdAt: '2026-02-01T00:00:00.000Z',
    },
    {
      id: 'pf_custom_portal',
      title: '3D Interactive Journal & Client Portal',
      category: '3D Interactive Websites',
      description: 'Scroll-driven 3D book experience with smooth physics, editorial typography, and integrated client login.',
      clientName: 'Orion Blueprint • Folio IV',
      demoUrl: '',
      screenshotUrl: '',
      technologies: ['Three.js', 'React', 'TypeScript', 'Lenis'],
      featured: true,
      published: true,
      createdAt: '2026-02-10T00:00:00.000Z',
    },
  ];
}

export function createDefaultFaqs() {
  return [
    {
      id: 'faq_1',
      question: 'How long will it take to launch my website?',
      answer: 'Starter Launch websites (1–3 pages) typically take 4–6 days. Business websites (5–7 pages) take 7–10 days, and Online Stores or Custom Web Apps take 2–6 weeks depending on features.',
    },
    {
      id: 'faq_2',
      question: 'Do I have to write all the text and prepare technical details myself?',
      answer: 'Not at all! Just tell us about your business in plain words over WhatsApp or phone. We help organize your pages, polish your headings and descriptions, and guide you on photos.',
    },
    {
      id: 'faq_3',
      question: 'Will my website work smoothly on both mobile phones and computers?',
      answer: 'Yes—100%. Every button, menu, font size, and interactive component is tested to feel fast and natural on Android phones, iPhones, tablets, and desktop monitors.',
    },
    {
      id: 'faq_4',
      question: 'How do payments work? Are there any hidden monthly charges?',
      answer: 'Zero hidden charges. Standard projects are split into simple milestones—typically 50% to begin and 50% once ready to launch (via UPI or bank transfer). Every package includes 1 full year of technical support.',
    },
    {
      id: 'faq_5',
      question: 'What happens after launch if I want to update a phone number, price, or photo?',
      answer: 'Every build includes 1 year of friendly post-launch support. Message us directly on WhatsApp for quick updates, or use the built-in CMS to edit pages anytime.',
    },
    {
      id: 'faq_6',
      question: 'Do I own my website and source code completely?',
      answer: 'Yes. Upon completion, you receive 100% ownership of your website code, design assets, and domain connection—never locked into a proprietary platform.',
    },
  ];
}

export function createDefaultDb() {
  const defaultFaqs = createDefaultFaqs();
  return {
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    admins: [],
    memberUsers: [],
    clientCodes: [],
    clientUsers: [],
    clients: [],
    leads: [],
    projects: [],
    invoices: [],
    payments: [],
    paymentSubmissions: [],
    expenses: [],
    bankStatements: [],
    walletAccounts: [],
    walletLedger: [],
    notifications: [],
    paymentSettings: {
      recipientName: 'TALANKI PRIYATAM NAGA SAI',
      upiId: '',
      qrImageUrl: '/images/upi-qr.jpg',
      bankDisplayInfo: 'Kotak Mahindra Bank (Verified UPI / Bank Transfer)',
      instructions:
        'Scan the PhonePe UPI QR code or use the UPI ID to pay the exact invoice amount. Upload your payment screenshot immediately after paying—our team will verify the credit in our Kotak bank account and issue your official receipt.',
      updatedAt: new Date().toISOString(),
    },
    services: createDefaultServices(),
    portfolio: createDefaultPortfolio(),
    messages: [],
    cms: {
      status: 'published',
      updatedAt: new Date().toISOString(),
      draft: {
        heroTitle: 'Handcrafted Websites, Made to Feel Like Home',
        heroSubtitle: 'Warm, fast, human-friendly websites, online stores, and custom web applications with transparent INR pricing.',
        aboutHeading: 'Every website is built by hand, never rushed off an assembly line.',
        aboutBody: 'At Orion, we craft clear, welcoming digital experiences with personal support.',
        contactPhone: '+91 89774 42978',
        contactEmail: '',
        whatsappNumber: '918977442978',
        instagramUrl: '',
        linkedinUrl: '',
        githubUrl: '',
        seoTitle: 'Orion | Handcrafted Websites, E-Commerce & Digital Craft',
        seoDescription: 'Orion crafts clear, fast, welcoming websites, online stores, and custom web apps with transparent fixed INR pricing and 1-year support.',
        testimonials: [],
        faqs: defaultFaqs,
        blogPosts: [],
      },
      published: {
        heroTitle: 'Handcrafted Websites, Made to Feel Like Home',
        heroSubtitle: 'Warm, fast, human-friendly websites, online stores, and custom web applications with transparent INR pricing.',
        aboutHeading: 'Every website is built by hand, never rushed off an assembly line.',
        aboutBody: 'At Orion, we craft clear, welcoming digital experiences with personal support.',
        contactPhone: '+91 89774 42978',
        contactEmail: '',
        whatsappNumber: '918977442978',
        instagramUrl: '',
        linkedinUrl: '',
        githubUrl: '',
        seoTitle: 'Orion | Handcrafted Websites, E-Commerce & Digital Craft',
        seoDescription: 'Orion crafts clear, fast, welcoming websites, online stores, and custom web apps with transparent fixed INR pricing and 1-year support.',
        testimonials: [],
        faqs: defaultFaqs,
        blogPosts: [],
      },
    },
    settings: {
      studioName: 'Orion',
      logoText: 'O',
      businessAddress: 'India',
      contactPhone: '+91 89774 42978',
      contactEmail: '',
      defaultCurrency: 'INR',
      taxRatePercent: 0,
      invoicePrefix: 'ORN',
      twoFactorEnabled: false,
      teamMembers: [],
      integrations: {
        paymentGateway: { provider: 'none', enabled: false, mode: 'manual' },
        emailProvider: { provider: 'none', enabled: false },
        analytics: { provider: 'none', enabled: false },
        storage: { provider: 'local', enabled: true },
      },
      notifications: {
        newLeadAlert: true,
        paymentProofAlert: true,
        deadlineReminderDays: 3,
      },
    },
    auditLogs: [],
    loginHistory: [],
  };
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function readDb() {
  const defaults = createDefaultDb();
  if (!fs.existsSync(DB_PATH)) {
    writeDb(defaults);
    return defaults;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    // Migrate legacy `inquiries` array into `leads` if present
    const existingLeads = Array.isArray(parsed.leads) ? parsed.leads : [];
    const legacyInquiries = Array.isArray(parsed.inquiries) ? parsed.inquiries : [];
    const mergedLeads = [...existingLeads];
    for (const inq of legacyInquiries) {
      if (!mergedLeads.some((l) => l.id === inq.id)) {
        mergedLeads.push({
          id: inq.id || `lead_${Date.now()}`,
          name: inq.fullName || 'Prospect',
          business: '',
          email: inq.email || '',
          phone: inq.phone || '',
          country: 'India',
          serviceInterested: inq.projectType || 'Website Project',
          estimatedBudget: inq.selectedPackage || '',
          requirements: inq.description || '',
          source: 'Website',
          stage: 'New',
          followUpDate: '',
          notes: '',
          createdAt: inq.createdAt || new Date().toISOString(),
        });
      }
    }

    return {
      ...defaults,
      ...parsed,
      sessionSecret: parsed.sessionSecret || defaults.sessionSecret,
      admins: Array.isArray(parsed.admins) ? parsed.admins : [],
      memberUsers: Array.isArray(parsed.memberUsers) ? parsed.memberUsers : [],
      clientCodes: Array.isArray(parsed.clientCodes) ? parsed.clientCodes : [],
      clientUsers: Array.isArray(parsed.clientUsers) ? parsed.clientUsers : [],
      clients: Array.isArray(parsed.clients) ? parsed.clients : [],
      leads: mergedLeads,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      paymentSubmissions: Array.isArray(parsed.paymentSubmissions) ? parsed.paymentSubmissions : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      bankStatements: Array.isArray(parsed.bankStatements) ? parsed.bankStatements : [],
      walletAccounts: Array.isArray(parsed.walletAccounts) ? parsed.walletAccounts : [],
      walletLedger: Array.isArray(parsed.walletLedger) ? parsed.walletLedger : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      paymentSettings: {
        ...defaults.paymentSettings,
        ...(parsed.paymentSettings || {}),
        qrImageUrl: parsed.paymentSettings?.qrImageUrl || '/images/upi-qr.jpg',
      },
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : defaults.services,
      portfolio:
        Array.isArray(parsed.portfolio) && parsed.portfolio.length > 0
          ? parsed.portfolio
          : defaults.portfolio,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      loginHistory: Array.isArray(parsed.loginHistory) ? parsed.loginHistory : [],
      cms: {
        ...defaults.cms,
        ...(parsed.cms || {}),
        draft: {
          ...defaults.cms.draft,
          ...(parsed.cms?.draft || {}),
          faqs:
            Array.isArray(parsed.cms?.draft?.faqs) && parsed.cms.draft.faqs.length > 0
              ? parsed.cms.draft.faqs
              : defaults.cms.draft.faqs,
        },
        published: {
          ...defaults.cms.published,
          ...(parsed.cms?.published || {}),
          faqs:
            Array.isArray(parsed.cms?.published?.faqs) && parsed.cms.published.faqs.length > 0
              ? parsed.cms.published.faqs
              : defaults.cms.published.faqs,
        },
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings || {}),
        integrations: {
          ...defaults.settings.integrations,
          ...(parsed.settings?.integrations || {}),
        },
        notifications: {
          ...defaults.settings.notifications,
          ...(parsed.settings?.notifications || {}),
        },
      },
    };
  } catch {
    writeDb(defaults);
    return defaults;
  }
}

export function writeDb(data) {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, DB_PATH);
}

/**
 * Ensures env-configured admin credentials work automatically on Vercel
 * (or when ORION_ADMIN_EMAIL / ORION_ADMIN_PASSWORD are set in .env).
 */
export function syncEnvAdmin(db) {
  const envEmail = (process.env.ORION_ADMIN_EMAIL || '').trim().toLowerCase();
  const envPass = process.env.ORION_ADMIN_PASSWORD || '';
  const envSecret = process.env.ORION_SESSION_SECRET || '';

  let changed = false;
  if (envSecret.length >= 16 && db.sessionSecret !== envSecret) {
    db.sessionSecret = envSecret;
    changed = true;
  }

  if (envEmail.length > 3 && envPass.length >= 8) {
    const exists = db.admins.some((a) => a.email === envEmail);
    if (!exists) {
      db.admins.push({
        id: 'admin_env_primary',
        name: 'Orion Admin',
        email: envEmail,
        role: 'admin',
        passwordHash: hashPassword(envPass),
        createdAt: new Date().toISOString(),
      });
      changed = true;
    }
  }

  if (changed) {
    try {
      writeDb(db);
    } catch {
      // Ignore write failures in restricted environments
    }
  }
  return db;
}

export function appendAuditLog(db, actor, action, entity, details = '') {
  const entry = {
    id: `aud_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    entity,
    details,
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  return entry;
}

export function pushClientNotification(db, { clientId = '', clientEmail = '', projectId = '', title, message, type = 'info' }) {
  const entry = {
    id: `ntf_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    clientId,
    clientEmail: String(clientEmail || '').trim().toLowerCase(),
    projectId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(entry);
  if (db.notifications.length > 500) {
    db.notifications = db.notifications.slice(0, 500);
  }
  return entry;
}
