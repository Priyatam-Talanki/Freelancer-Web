import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { getRouteMeta, SEO_ROUTES } from '../../seo/routes';

/**
 * Visible breadcrumb trail on inner public pages (matching BreadcrumbList JSON-LD).
 */
export const Breadcrumbs: React.FC = () => {
  const { pathname } = useLocation();
  const meta = getRouteMeta(pathname);

  if (!meta || !meta.indexable || meta.path === '/') {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1"
    >
      <ol className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF8F1]/80 border border-[#D8CCB8] text-xs font-mono text-[#5E5146]">
        <li>
          <Link
            to="/"
            className="inline-flex items-center gap-1 hover:text-[#A64B2A] transition-colors"
          >
            <Home className="w-3 h-3" />
            <span>Home</span>
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="w-3 h-3 text-[#8A7B6D]" />
        </li>
        <li aria-current="page" className="font-bold text-[#2B231D]">
          {meta.label}
        </li>
      </ol>
    </nav>
  );
};

/**
 * Data-driven Related Pages block using real <a href> links to prevent orphan pages.
 */
export const RelatedPagesBar: React.FC = () => {
  const { pathname } = useLocation();
  const meta = getRouteMeta(pathname);

  if (!meta || !meta.indexable || !meta.relatedPaths || meta.relatedPaths.length === 0) {
    return null;
  }

  const related = meta.relatedPaths
    .map((p) => SEO_ROUTES.find((r) => r.path === p))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  if (related.length === 0) return null;

  return (
    <aside
      aria-label="Related pages"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-dashed border-[#D8CCB8]"
    >
      <span className="font-mono text-[11px] uppercase tracking-widest text-[#8A7B6D] block mb-3">
        Continue Exploring Orion
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {related.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="p-4 rounded-2xl bg-[#FBF8F1] border border-[#D8CCB8] hover:border-[#A64B2A] transition-colors block"
          >
            <span className="font-serif font-bold text-base text-[#2B231D] block">
              {item.label}
            </span>
            <span className="text-xs text-[#5E5146] mt-1 line-clamp-2 block">
              {item.description}
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
};
