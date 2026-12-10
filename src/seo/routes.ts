export interface SeoRouteMeta {
  path: string;
  label: string;
  title: string;
  description: string;
  h1: string;
  summary: string;
  keywords: string;
  priority: string;
  changefreq: 'weekly' | 'monthly';
  lastmod: string;
  indexable: boolean;
  hasFaq?: boolean;
  relatedPaths?: string[];
}

export const SITE_URL = 'https://orion.talanki.in';
export const BRAND_NAME = 'Orion';

export const SEO_ROUTES: SeoRouteMeta[] = [
  {
    path: '/',
    label: 'Home',
    title: 'Handcrafted Websites & E-Commerce in India | Orion',
    description:
      'Orion builds warm, fast, mobile-friendly websites, online stores, and custom web apps with fixed INR pricing starting at ₹5,000 and 1-year support.',
    h1: 'Handcrafted Websites, Online Stores & Custom Web Apps',
    summary:
      'Orion is an independent web workshop in India crafting clear, fast, welcoming websites, e-commerce stores, and bespoke React web applications with transparent fixed INR pricing and 1 full year of post-launch support.',
    keywords:
      'freelance web developer India, small business website India, custom website design, e-commerce website India, fixed price web design, Orion',
    priority: '1.0',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
    hasFaq: true,
    relatedPaths: ['/services', '/portfolio', '/pricing', '/process'],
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
    keywords: 'web design services India, e-commerce development, custom React web apps, UI UX redesign',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
    relatedPaths: ['/pricing', '/portfolio', '/process', '/contact'],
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
    keywords: 'website portfolio India, web design showcase, React portfolio, business website examples',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-05',
    indexable: true,
    relatedPaths: ['/services', '/templates', '/pricing', '/process'],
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
    keywords: 'website templates India, college ERP template, inventory management template, 3D gallery template, portfolio template, Orion',
    priority: '0.9',
    changefreq: 'weekly',
    lastmod: '2026-12-09',
    indexable: true,
    relatedPaths: ['/portfolio', '/services', '/pricing', '/contact'],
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
    keywords: 'photo gallery website template, scroll camera pullback gallery, photographer website India, Orion',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
    relatedPaths: ['/templates', '/templates/portfolio', '/pricing'],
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
    keywords: 'college ERP template India, student attendance portal, university ERP web app, Orion',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
    relatedPaths: ['/templates', '/templates/inventory', '/pricing'],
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
    keywords: 'inventory management template India, warehouse stock app, SKU tracker web app, Orion',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
    relatedPaths: ['/templates', '/templates/erp', '/pricing'],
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
    keywords: 'creative developer portfolio template, Priyatam Talanki, talanki.in, Orion portfolio template',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-09',
    indexable: true,
    relatedPaths: ['/templates', '/templates/gallery', '/pricing'],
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
    keywords: 'website pricing India, affordable website cost INR, small business website packages India',
    priority: '0.9',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
    hasFaq: true,
    relatedPaths: ['/services', '/portfolio', '/process', '/contact'],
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
    keywords: 'website development process, how websites are built, freelance web workflow',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
    relatedPaths: ['/services', '/pricing', '/about', '/contact'],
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
    keywords: 'about Orion web workshop, independent web developer India, freelance web studio',
    priority: '0.7',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
    relatedPaths: ['/services', '/portfolio', '/pricing', '/contact'],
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
    keywords: 'contact web developer India, WhatsApp website enquiry, hire freelance web developer',
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: true,
    relatedPaths: ['/pricing', '/services', '/portfolio', '/about'],
  },
  {
    path: '/login',
    label: 'Sign In',
    title: 'Sign In | Orion',
    description: 'Sign in to your Orion client portal or admin workspace.',
    h1: 'Sign In to Orion',
    summary: 'Private member and admin login portal.',
    keywords: '',
    priority: '0.0',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: false,
  },
  {
    path: '/register',
    label: 'Create Account',
    title: 'Create Account | Orion',
    description: 'Register a free Orion account to submit project enquiries and track balances.',
    h1: 'Create Your Orion Account',
    summary: 'Private client registration page.',
    keywords: '',
    priority: '0.0',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: false,
  },
  {
    path: '/admin',
    label: 'Admin Dashboard',
    title: 'Admin Dashboard | Orion',
    description: 'Protected Orion business management dashboard.',
    h1: 'Orion Admin Dashboard',
    summary: 'Private administration control room.',
    keywords: '',
    priority: '0.0',
    changefreq: 'monthly',
    lastmod: '2026-12-05',
    indexable: false,
  },
];

export const FAQ_SCHEMA_ITEMS = [
  {
    question: 'How long will it take to launch my website?',
    answer:
      'Starter Launch websites (1–3 pages) typically take 4–6 days. Business websites (5–7 pages) take 7–10 days, and Online Stores or Custom Web Apps take 2–6 weeks depending on features. We share a live preview link so you can watch progress comfortably.',
  },
  {
    question: 'Do I have to write all the text and prepare technical details myself?',
    answer:
      'Not at all! Just tell us about your business in plain words over WhatsApp or phone. We help organize your pages, polish your headings and descriptions, and guide you on photos so everything looks cohesive.',
  },
  {
    question: 'Will my website work smoothly on both mobile phones and computers?',
    answer:
      'Yes—100%. Most visitors in India browse on their phones, so every button, menu, font size, and interactive component is tested to feel fast and natural on Android phones, iPhones, tablets, and desktop monitors.',
  },
  {
    question: 'How do payments work? Are there any hidden monthly charges?',
    answer:
      'Zero hidden charges. Standard projects are split into simple milestones—typically 50% to begin and 50% once your site is ready to go live (via UPI or bank transfer). Every package includes 1 full year of technical support, with optional renewal at ₹3,000/year after Year 1.',
  },
  {
    question: 'What happens after launch if I want to update a phone number, price, or photo?',
    answer:
      'Every build includes 1 year of friendly post-launch support. You can message us directly on WhatsApp for quick assistance, or choose a CMS option so you can edit pages yourself anytime.',
  },
  {
    question: 'Do I own my website and source code completely?',
    answer:
      'Yes. Upon completion, you receive 100% ownership of your website code, design assets, and domain connection—you are never locked into a proprietary platform.',
  },
];

export function getRouteMeta(pathname: string): SeoRouteMeta | undefined {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return SEO_ROUTES.find((r) => r.path === clean);
}
