import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');

const SITE_URL = 'https://orion.talanki.in';
const BRAND = 'Orion';
const OG_IMAGE = `${SITE_URL}/og-image.svg`;

const ROUTES = [
  {
    path: '/',
    label: 'Home',
    title: 'Handcrafted Websites & E-Commerce in India | Orion',
    description:
      'Orion builds warm, fast, mobile-friendly websites, online stores, and custom web apps with fixed INR pricing starting at ₹5,000 and 1-year support.',
    h1: 'Handcrafted Websites, Online Stores & Custom Web Apps',
    summary:
      'Orion is an independent web workshop in India crafting clear, fast, welcoming websites, e-commerce stores, and bespoke React web applications with transparent fixed INR pricing and 1 full year of post-launch support.',
    priority: '1.0',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
    hasFaq: true,
  },
  {
    path: '/services',
    label: 'Services & Craft',
    title: 'Web Design, E-Commerce & Custom App Services | Orion',
    description:
      'Explore Orion web services: business websites, e-commerce stores, UI/UX redesigns, and custom React web applications built for speed and clarity.',
    h1: 'Web Design, Online Stores & Custom Web App Services',
    summary:
      'We design and engineer business websites, boutique online stores, editorial UI/UX refreshes, and custom client portals built to load fast on Indian mobile networks and worldwide.',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
  },
  {
    path: '/portfolio',
    label: 'Work Book',
    title: 'Website Portfolio & Interactive Work Book | Orion',
    description:
      'Browse the Orion Work Book featuring handcrafted local business websites, starter launchpads, online storefronts, and 3D interactive web experiences.',
    h1: 'The Orion Work Book & Website Showcase',
    summary:
      'Flip through our handcrafted blueprints for local businesses, personal portfolios, boutique e-commerce stores, and bespoke interactive web applications.',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
  },
  {
    path: '/templates',
    label: 'Templates',
    title: 'Interactive Website & Web App Templates | Orion',
    description:
      'Experience live Orion templates directly in your browser: Photo-Thread Gallery, College ERP, Inventory Management, and Creator Portfolio.',
    h1: 'Interactive Orion Website & App Templates',
    summary:
      'Explore and test live Orion templates organized into Gallery, College ERP, Inventory Management, and Portfolio groups.',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-09',
    indexable: true,
  },
  {
    path: '/templates/gallery',
    label: 'Photo-Thread Gallery',
    title: 'Cinema Photo-Thread Gallery Template | Orion',
    description:
      'Scroll-driven movie-style photo thread gallery where the camera pulls backward to reveal and separate clothespin prints.',
    h1: 'Cinema Photo-Thread Gallery Template',
    summary:
      'Interactive scroll-driven darkroom photo gallery template with camera pull-back depth and tap-to-inspect lightbox.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
  },
  {
    path: '/templates/erp',
    label: 'College ERP Template',
    title: 'CampusOne College ERP Live Template | Orion',
    description:
      'Interactive College ERP template with live student attendance, department filters, timetables, tuition fee ledger, and CGPA tracking.',
    h1: 'CampusOne College ERP Template',
    summary:
      'Clean, user-friendly College ERP web application template built for universities and engineering colleges.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
  },
  {
    path: '/templates/inventory',
    label: 'Inventory Template',
    title: 'StockFlow Inventory Management Template | Orion',
    description:
      'Interactive inventory management template with live Stock In/Out controls, low-stock alerts, SKU creation, and ₹ stock valuation.',
    h1: 'StockFlow Inventory Management Template',
    summary:
      'Real-time warehouse and retail inventory management web app template built with Orion.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
  },
  {
    path: '/templates/portfolio',
    label: 'Portfolio Template',
    title: 'Priyatam Talanki Signature Portfolio Template | Orion',
    description:
      'Bold cobalt-chrome motion portfolio template featuring Priyatam Talanki (talanki.in) with 3D WebGL, AI, and full-stack project showcases.',
    h1: 'Priyatam Talanki Signature Portfolio Template',
    summary:
      'High-impact creative developer portfolio template featuring cobalt-chrome typography, framed portrait, star skill stack, and project showcase.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
  },
  {
    path: '/pricing',
    label: 'Pricing & Estimator',
    title: 'Fixed INR Website Pricing & Cost Estimator | Orion',
    description:
      'Transparent fixed INR website packages starting at ₹5,000 for Launch, ₹8,000 for Business, and ₹15,000 for Professional—all with 1-year support included.',
    h1: 'Transparent Fixed INR Website Pricing Packages',
    summary:
      'No hidden agency retainers. Choose Launch (₹5,000), Business (₹8,000), Professional (₹15,000), E-Commerce Stores (from ₹30,000), or Custom Web Apps (from ₹60,000), all with 1 full year of technical support.',
    priority: '0.9',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
    hasFaq: true,
    hasOffers: true,
  },
  {
    path: '/process',
    label: 'Our Process',
    title: '6-Step Website Design & Launch Process | Orion',
    description:
      'See how Orion takes your website from a simple WhatsApp conversation to design preview, mobile testing, fast launch, and 1 year of ongoing care.',
    h1: 'Our 6-Step Handcrafted Website Process',
    summary:
      'From plain-English discovery and fixed-price quotation to interactive staging previews, speed optimization, live deployment, and 1 full year of friendly WhatsApp support.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
  },
  {
    path: '/about',
    label: 'About Orion',
    title: 'About Orion — Independent Web Workshop in India',
    description:
      'Meet Orion: an independent web design and engineering workshop focused on warm readability, fast mobile loading, honest pricing, and direct developer support.',
    h1: 'About Orion — Built by Hand, Never Off an Assembly Line',
    summary:
      'Orion takes on a focused number of projects at a time so every client speaks directly with the person designing and coding their website—with 100% code ownership and zero jargon.',
    priority: '0.7',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
  },
  {
    path: '/contact',
    label: 'Contact',
    title: 'Contact Orion on WhatsApp — Start Your Website | Orion',
    description:
      'Reach Orion directly on WhatsApp (+91 89774 42978) to discuss your business website, online store, or custom web application. Mon–Sat, 10 AM – 8 PM IST.',
    h1: 'Start Your Website Conversation on WhatsApp',
    summary:
      'Message Orion directly on WhatsApp (+91 89774 42978) or prepare a 1-minute guided project brief—no sales scripts, just a direct conversation with the developer.',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
  },
  {
    path: '/login',
    label: 'Sign In',
    title: 'Sign In | Orion',
    description: 'Sign in to your Orion client portal or admin workspace.',
    h1: 'Sign In to Orion',
    summary: 'Member and admin login.',
    indexable: false,
  },
  {
    path: '/register',
    label: 'Create Account',
    title: 'Create Account | Orion',
    description: 'Create an Orion account.',
    h1: 'Create Your Orion Account',
    summary: 'Member registration.',
    indexable: false,
  },
  {
    path: '/admin',
    label: 'Admin Dashboard',
    title: 'Admin Dashboard | Orion',
    description: 'Protected Orion administration dashboard.',
    h1: 'Orion Admin Dashboard',
    summary: 'Protected admin area.',
    indexable: false,
  },
  {
    path: '/portal',
    label: 'Client Portal',
    title: 'Client Portal | Orion',
    description: 'Private Orion client project portal.',
    h1: 'Orion Client Portal',
    summary: 'Private client dashboard.',
    indexable: false,
  },
];

const FAQS = [
  {
    q: 'How long will it take to launch my website?',
    a: 'Starter Launch websites (1–3 pages) typically take 4–6 days. Business websites (5–7 pages) take 7–10 days, and Online Stores or Custom Web Apps take 2–6 weeks depending on features. We share a live preview link so you can watch progress comfortably.',
  },
  {
    q: 'Do I have to write all the text and prepare technical details myself?',
    a: 'Not at all! Just tell us about your business in plain words over WhatsApp or phone. We help organize your pages, polish your headings and descriptions, and guide you on photos so everything looks cohesive.',
  },
  {
    q: 'Will my website work smoothly on both mobile phones and computers?',
    a: 'Yes—100%. Most visitors in India browse on their phones, so every button, menu, font size, and interactive component is tested to feel fast and natural on Android phones, iPhones, tablets, and desktop monitors.',
  },
  {
    q: 'How do payments work? Are there any hidden monthly charges?',
    a: 'Zero hidden charges. Standard projects are split into simple milestones—typically 50% to begin and 50% once your site is ready to go live (via UPI or bank transfer). Every package includes 1 full year of technical support, with optional renewal at ₹3,000/year after Year 1.',
  },
  {
    q: 'What happens after launch if I want to update a phone number, price, or photo?',
    a: 'Every build includes 1 year of friendly post-launch support. You can message us directly on WhatsApp for quick assistance, or choose a CMS option so you can edit pages yourself anytime.',
  },
  {
    q: 'Do I own my website and source code completely?',
    a: 'Yes. Upon completion, you receive 100% ownership of your website code, design assets, and domain connection—you are never locked into a proprietary platform.',
  },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildJsonLd(route) {
  const canonical = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
  const graph = [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#organization`,
      name: BRAND,
      url: SITE_URL,
      description:
        'Orion is an independent web design and engineering workshop crafting clear, fast websites, online stores, and custom web apps with fixed INR pricing and 1-year support.',
      telephone: '+918977442978',
      currenciesAccepted: 'INR',
      paymentAccepted: 'UPI, Bank Transfer, NEFT, IMPS',
      priceRange: '₹5,000 - ₹60,000+',
      address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement:
        route.path === '/'
          ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }]
          : [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: route.label, item: canonical },
            ],
    },
  ];

  if (route.hasOffers) {
    graph.push({
      '@type': 'OfferCatalog',
      name: 'Orion Fixed INR Website Packages',
      itemListElement: [
        { '@type': 'Offer', name: 'Launch Website (1–3 pages)', price: '5000', priceCurrency: 'INR' },
        { '@type': 'Offer', name: 'Business Website (5–7 pages)', price: '8000', priceCurrency: 'INR' },
        { '@type': 'Offer', name: 'Professional Website (8–12 pages)', price: '15000', priceCurrency: 'INR' },
        { '@type': 'Offer', name: 'E-Commerce Store', price: '30000', priceCurrency: 'INR' },
        { '@type': 'Offer', name: 'Custom Web Application', price: '60000', priceCurrency: 'INR' },
      ],
    });
  }

  if (route.hasFaq) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function buildPrerenderedFallbackHtml(route, publicRoutes) {
  const navLinks = publicRoutes
    .map((r) => `<a href="${r.path}">${escapeHtml(r.label)}</a>`)
    .join(' · ');

  const faqHtml = route.hasFaq
    ? `<section><h2>Frequently Asked Questions</h2>${FAQS.map(
        (f) => `<article><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></article>`
      ).join('')}</section>`
    : '';

  return `<div id="root"><main style="max-width:800px;margin:0 auto;padding:48px 20px;font-family:Georgia,serif;color:#2B231D"><nav aria-label="Primary">${navLinks}</nav><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.summary)}</p>${faqHtml}<p>Direct WhatsApp Enquiry: <a href="https://wa.me/918977442978">+91 89774 42978</a></p></main></div>`;
}

function applyRouteMetaToTemplate(template, route, publicRoutes) {
  const canonical = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
  const robotsContent = route.indexable
    ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    : 'noindex, nofollow';

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robotsContent}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonical}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonical}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );

  if (!/property="og:image"/i.test(html)) {
    html = html.replace(
      /<\/head>/i,
      `  <meta property="og:image" content="${OG_IMAGE}" />\n  <meta name="twitter:image" content="${OG_IMAGE}" />\n</head>`
    );
  }

  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">${buildJsonLd(route)}</script>`
  );

  if (route.indexable) {
    html = html.replace(
      /<div id="root"><\/div>/i,
      buildPrerenderedFallbackHtml(route, publicRoutes)
    );
  }

  return html;
}

function generateSitemap(publicRoutes) {
  const urls = publicRoutes
    .map((r) => {
      const loc = r.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.path}`;
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${r.lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function generateLlmsTxt(publicRoutes) {
  const pageList = publicRoutes
    .map((r) => `- [${r.label}](${r.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.path}`}): ${r.description}`)
    .join('\n');

  return `# ${BRAND}\n> Independent Web Workshop in India Crafting Warm, Fast, Accessible Websites, Online Stores, and Custom Web Applications.\n\n## Key Pages\n${pageList}\n\n## Fixed Pricing (INR)\n- Launch Website (1–3 pages): ₹5,000\n- Business Website (5–7 pages): ₹8,000\n- Professional Website (8–12 pages): ₹15,000\n- Online Stores / E-Commerce: Starting at ₹30,000\n- Custom Web Applications: Starting at ₹60,000\n- Every package includes 1 full year of technical support.\n\n## Direct Contact\n- WhatsApp: https://wa.me/918977442978 (+91 89774 42978)\n- Hours: Mon – Sat (10:00 AM – 8:00 PM IST)\n- Full details: ${SITE_URL}/llms-full.txt\n`;
}

function generateLlmsFullTxt(publicRoutes) {
  const sections = publicRoutes
    .map(
      (r) =>
        `### ${r.label} (${r.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.path}`})\n**Title:** ${r.title}\n\n${r.summary}`
    )
    .join('\n\n');

  const faqSection = FAQS.map((f) => `### ${f.q}\n${f.a}`).join('\n\n');

  return `# ${BRAND} — Full Reference for AI Search & Assistants\n\n## Pages & Capabilities\n${sections}\n\n## Frequently Asked Questions\n${faqSection}\n\n## Contact & Ownership\n- WhatsApp: https://wa.me/918977442978 (+91 89774 42978)\n- Clients receive 100% source code ownership and 1 full year of post-launch technical support.\n`;
}

function main() {
  const baseHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(baseHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(baseHtmlPath, 'utf8');
  const publicRoutes = ROUTES.filter((r) => r.indexable);

  for (const route of ROUTES) {
    const rendered = applyRouteMetaToTemplate(template, route, publicRoutes);
    if (route.path === '/') {
      fs.writeFileSync(baseHtmlPath, rendered, 'utf8');
    } else {
      const targetDir = path.join(DIST, route.path.replace(/^\//, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
    }
  }

  // Generate real 404.html (prevents soft-404 on Vercel)
  const notFoundRoute = {
    path: '/404',
    label: 'Page Not Found',
    title: 'Page Not Found (404) | Orion',
    description: 'The requested page could not be found on Orion.',
    h1: 'Page Not Found (404)',
    summary: 'This page is not in our journal. Return to the Orion homepage or browse our services and pricing.',
    indexable: false,
  };
  fs.writeFileSync(
    path.join(DIST, '404.html'),
    applyRouteMetaToTemplate(template, notFoundRoute, publicRoutes),
    'utf8'
  );

  // Sync sitemap.xml, llms.txt, llms-full.txt to both dist/ and public/
  const sitemapXml = generateSitemap(publicRoutes);
  const llmsTxt = generateLlmsTxt(publicRoutes);
  const llmsFullTxt = generateLlmsFullTxt(publicRoutes);

  for (const dir of [DIST, PUBLIC]) {
    fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(path.join(dir, 'llms.txt'), llmsTxt, 'utf8');
    fs.writeFileSync(path.join(dir, 'llms-full.txt'), llmsFullTxt, 'utf8');
  }

  console.log(
    `[vibe-seo] Prerendered ${ROUTES.length} routes + 404.html, and generated sitemap.xml, llms.txt & llms-full.txt.`
  );
}

main();
