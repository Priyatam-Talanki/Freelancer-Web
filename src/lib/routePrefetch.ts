/**
 * Lightweight route chunk prefetcher.
 * Preloads the matching React.lazy() bundle on hover/focus/touch so
 * navigating between pages feels instantaneous with zero network waterfall.
 */
const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  '/': () => import('../pages/HomePage'),
  '/services': () => import('../pages/ServicesPage'),
  '/portfolio': () => import('../pages/PortfolioPage'),
  '/templates': () => import('../pages/TemplatesPage'),
  '/templates/gallery': () => import('../components/templates/GalleryThreadTemplate'),
  '/templates/erp': () => import('../components/templates/CollegeErpTemplate'),
  '/templates/inventory': () => import('../components/templates/InventoryTemplate'),
  '/templates/portfolio': () => import('../components/templates/TalankiPortfolioTemplate'),
  '/pricing': () => import('../pages/PricingPage'),
  '/process': () => import('../pages/ProcessPage'),
  '/about': () => import('../pages/AboutPage'),
  '/contact': () => import('../pages/ContactPage'),
  '/login': () => import('../pages/AuthPage'),
  '/register': () => import('../pages/AuthPage'),
  '/admin': () => import('../pages/AdminDashboardPage'),
  '/portal': () => import('../pages/ClientDashboardPage'),
};

const prefetched = new Set<string>();

export function prefetchRoute(path: string): void {
  const cleanPath = path.split('?')[0];
  if (prefetched.has(cleanPath)) return;
  const loader = ROUTE_LOADERS[cleanPath];
  if (!loader) return;
  prefetched.add(cleanPath);
  void loader().catch(() => {
    prefetched.delete(cleanPath);
  });
}
