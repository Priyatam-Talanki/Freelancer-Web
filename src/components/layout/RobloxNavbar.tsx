import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, ArrowUpRight, User, Shield, Menu, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { smoothScrollTo } from '../../lib/smoothScroll';
import { prefetchRoute } from '../../lib/routePrefetch';
import { useAuth } from '../../context/AuthContext';

export interface NavbarProps {
  onOpenInquiryModal: () => void;
}

const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.6,
};

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/portfolio', label: 'Work Book' },
  { path: '/templates', label: 'Templates' },
  { path: '/process', label: 'Process' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

/**
 * Floating Frosted-Glass Capsule Navbar:
 * - Preserves the signature translucent floating pill frame (`dynamic-island-glass`)
 *   without any Dynamic Island expand/collapse morphing.
 * - Desktop (lg+): Always-visible full glass capsule with smooth active/hover link pills.
 * - Mobile (<lg): Compact floating glass bar + clean 2-column dropdown menu.
 */
export const RobloxNavbar: React.FC<NavbarProps> = ({ onOpenInquiryModal }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, isClient } = useAuth();

  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileWrapRef = useRef<HTMLDivElement>(null);

  const isAuthRoute =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/admin' ||
    location.pathname === '/portal';
  const authDestination = isAdmin ? '/admin' : isClient ? '/portal' : '/login';
  const authButtonLabel = isAdmin ? 'Admin' : user ? user.name.split(' ')[0] : 'Sign In';

  // Close mobile dropdown whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile dropdown when tapping outside
  useEffect(() => {
    const onPointerDownOutside = (e: PointerEvent) => {
      if (mobileWrapRef.current && !mobileWrapRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDownOutside);
    return () => document.removeEventListener('pointerdown', onPointerDownOutside);
  }, []);

  const handleGo = (path: string) => {
    setMobileMenuOpen(false);
    setHoveredPath(null);
    if (location.pathname === path) {
      smoothScrollTo(0);
    } else {
      navigate(path);
    }
  };

  return (
    <header className="fixed top-3 sm:top-4 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      {/* ══════════════════════════════════════════════════════════════════
          MOBILE / TABLET FLOATING GLASS PILL (< 1024px)
         ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={mobileWrapRef}
        className="lg:hidden w-full max-w-md pointer-events-auto relative"
      >
        <div className="dynamic-island-glass rounded-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-[#2B231D]">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleGo('/')}
            className="flex items-center gap-2 pl-0.5 pr-2 py-0.5 rounded-full active:scale-95 transition-transform cursor-pointer shrink-0"
            aria-label="Orion Home"
          >
            <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#A64B2A] to-[#C8643E] flex items-center justify-center shadow-[0_3px_10px_rgba(166,75,42,0.32)] border border-white/50">
              <BookOpen className="w-3.5 h-3.5 text-[#FBF8F1]" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#22C55E] border-[1.5px] border-white" />
            </div>
            <span className="font-serif font-bold text-sm tracking-tight text-[#2B231D]">
              Orion
            </span>
          </button>

          {/* Right Quick Actions: Sign In + Menu Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleGo(authDestination)}
              onMouseEnter={() => prefetchRoute(authDestination)}
              onFocus={() => prefetchRoute(authDestination)}
              onTouchStart={() => prefetchRoute(authDestination)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                isAuthRoute
                  ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                  : 'bg-white/65 active:bg-white/90 text-[#2B231D] border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
              }`}
            >
              {isAdmin ? (
                <Shield className="w-3.5 h-3.5 text-[#A64B2A]" />
              ) : (
                <User className="w-3.5 h-3.5 text-[#A64B2A]" />
              )}
              <span className="max-w-[78px] truncate">{authButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`w-9 h-9 rounded-full inline-flex items-center justify-center border transition-colors cursor-pointer ${
                mobileMenuOpen
                  ? 'bg-[#A64B2A] text-[#FBF8F1] border-[#8E3E21]'
                  : 'bg-white/70 text-[#2B231D] border-white/85'
              }`}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 dynamic-island-glass rounded-3xl p-3 text-[#2B231D] shadow-[0_18px_40px_rgba(43,35,29,0.18)]"
            >
              <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleGo(item.path)}
                      onTouchStart={() => prefetchRoute(item.path)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs font-semibold text-left flex items-center justify-between transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#A64B2A] text-[#FBF8F1] shadow-sm'
                          : 'bg-white/55 active:bg-white/85 text-[#2B231D] border border-white/75'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FBF8F1]" />
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-2.5 pt-2.5 border-t border-[#2B231D]/10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInquiryModal();
                  }}
                  className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-[#A64B2A] active:bg-[#8E3E21] text-[#FBF8F1] text-xs font-semibold shadow-[0_4px_14px_rgba(166,75,42,0.28)] cursor-pointer"
                >
                  <span>Start a Project / Inquire</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          DESKTOP FLOATING FROSTED-GLASS CAPSULE FRAME (lg+)
          Static, always-open signature glass frame — no Dynamic Island morphing
         ══════════════════════════════════════════════════════════════════ */}
      <div className="hidden lg:flex items-center gap-2 pointer-events-auto dynamic-island-glass rounded-full px-3 py-1.5 text-[#2B231D] max-w-[96vw]">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleGo('/')}
          className="flex items-center gap-2 pl-0.5 pr-2.5 py-0.5 rounded-full hover:bg-white/45 transition-colors cursor-pointer shrink-0"
        >
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#A64B2A] to-[#C8643E] flex items-center justify-center shadow-[0_3px_10px_rgba(166,75,42,0.32)] border border-white/50">
            <BookOpen className="w-3.5 h-3.5 text-[#FBF8F1]" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#22C55E] border-[1.5px] border-white" />
          </div>
          <span className="font-serif font-bold text-sm tracking-tight text-[#2B231D]">
            Orion
          </span>
        </button>

        {/* Subtle vertical glass divider */}
        <span aria-hidden="true" className="h-4 w-px bg-[#2B231D]/12 shrink-0" />

        {/* Navigation Links */}
        <nav
          onMouseLeave={() => setHoveredPath(null)}
          className="flex items-center justify-center gap-0.5 px-0.5"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            const isHovered = hoveredPath === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleGo(item.path)}
                onMouseEnter={() => {
                  setHoveredPath(item.path);
                  prefetchRoute(item.path);
                }}
                onFocus={() => prefetchRoute(item.path)}
                className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#FBF8F1] font-semibold'
                    : 'text-[#2B231D]/85 hover:text-[#2B231D]'
                }`}
              >
                {isHovered && !isActive && (
                  <motion.span
                    layoutId="nav-hover-bg"
                    transition={PILL_SPRING}
                    className="absolute inset-0 rounded-full bg-white/60 border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] -z-10"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bg"
                    transition={PILL_SPRING}
                    className="absolute inset-0 rounded-full bg-[#A64B2A]/90 border border-white/35 shadow-[0_4px_12px_rgba(166,75,42,0.3)] -z-10"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Subtle vertical glass divider */}
        <span aria-hidden="true" className="h-4 w-px bg-[#2B231D]/12 shrink-0" />

        {/* Desktop Sign In & Inquire CTAs */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleGo(authDestination)}
            onMouseEnter={() => prefetchRoute(authDestination)}
            onFocus={() => prefetchRoute(authDestination)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isAuthRoute
                ? 'bg-[#A64B2A]/90 text-[#FBF8F1] border-white/40'
                : 'bg-white/60 hover:bg-white/85 text-[#2B231D] border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
            }`}
          >
            {isAdmin ? (
              <Shield className="w-3.5 h-3.5 text-[#A64B2A]" />
            ) : (
              <User className="w-3.5 h-3.5 text-[#A64B2A]" />
            )}
            <span>{authButtonLabel}</span>
          </button>
          <button
            type="button"
            onClick={onOpenInquiryModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2B231D]/90 hover:bg-[#2B231D] backdrop-blur-md border border-white/35 text-[#FBF8F1] text-xs font-semibold shadow-[0_4px_14px_rgba(43,35,29,0.22)] transition-colors cursor-pointer"
          >
            <span>Inquire</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
