import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, ArrowUpRight, ChevronDown, User, Shield, Menu, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { smoothScrollTo } from '../../lib/smoothScroll';
import { useAuth } from '../../context/AuthContext';

export interface NavbarProps {
  onOpenInquiryModal: () => void;
}

const ISLAND_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 29,
  mass: 0.65,
};

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/portfolio', label: 'Work Book' },
  { path: '/process', label: 'Process' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

/**
 * Responsive Frosted-Glass Navigation:
 * - Desktop (lg+): Translucent Frosted-Glass Dynamic Island with liquid-spring hover/click expand.
 * - Mobile (<lg): Stable full-width glass bar + smooth dropdown menu panel (zero ResizeObserver jitter).
 */
export const RobloxNavbar: React.FC<NavbarProps> = ({ onOpenInquiryModal }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  // Desktop Dynamic Island state
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [measuredSize, setMeasuredSize] = useState<{ w: number; h: number } | null>(null);

  // Mobile Menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileWrapRef = useRef<HTMLDivElement>(null);

  const isAuthRoute =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/admin' ||
    location.pathname === '/portal';
  const authDestination = isAdmin ? '/admin' : user ? '/portal' : '/login';
  const authButtonLabel = isAdmin ? 'Admin' : user ? user.name.split(' ')[0] : 'Sign In';
  const activeItem =
    NAV_ITEMS.find((i) => i.path === location.pathname) ||
    (isAuthRoute ? { path: authDestination, label: authButtonLabel } : NAV_ITEMS[0]);

  // Close menus whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setIsOpen(false);
  }, [location.pathname]);

  // Measure Desktop Dynamic Island sizer
  useEffect(() => {
    const el = sizerRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setMeasuredSize({
          w: Math.ceil(rect.width),
          h: Math.ceil(rect.height),
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, location.pathname]);

  // Desktop-only welcome bloom (never fires on mobile/touch screens)
  useEffect(() => {
    const isDesktopPointer =
      typeof window !== 'undefined' &&
      window.innerWidth >= 1024 &&
      window.matchMedia &&
      window.matchMedia('(hover: hover)').matches;
    if (!isDesktopPointer) return;

    const tOpen = window.setTimeout(() => setIsOpen(true), 900);
    const tClose = window.setTimeout(() => setIsOpen(false), 2700);
    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tClose);
    };
  }, []);

  // Desktop scroll-close & click-outside handlers
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastY);
      if (dy > 24) {
        setIsOpen(false);
        lastY = window.scrollY;
      }
    };

    const onPointerDownOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (shellRef.current && !shellRef.current.contains(target)) {
        setIsOpen(false);
      }
      if (mobileWrapRef.current && !mobileWrapRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerdown', onPointerDownOutside);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerdown', onPointerDownOutside);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      clearCloseTimer();
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        setIsOpen(false);
        setHoveredPath(null);
      }, 160);
    }
  };

  const handleGo = (path: string) => {
    setIsOpen(false);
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
          MOBILE / TABLET NAVBAR (< 1024px) — Rock-Solid Glass Bar + Menu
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
              <nav
                className="grid grid-cols-2 gap-1.5"
                aria-label="Mobile navigation"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleGo(item.path)}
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
          DESKTOP DYNAMIC ISLAND NAVBAR (lg+)
         ══════════════════════════════════════════════════════════════════ */}
      <motion.div
        ref={shellRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={
          measuredSize
            ? {
                width: measuredSize.w,
                height: measuredSize.h,
                borderRadius: 28,
              }
            : undefined
        }
        transition={ISLAND_SPRING}
        style={{ willChange: 'width, height, border-radius' }}
        className="hidden lg:block pointer-events-auto dynamic-island-glass overflow-hidden text-[#2B231D] max-w-[95vw]"
      >
        <div ref={sizerRef} className="w-max max-w-[94vw]">
          <AnimatePresence mode="wait" initial={false}>
            {!isOpen ? (
              /* ── CLOSED / COMPACT GLASS DYNAMIC ISLAND ── */
              <motion.div
                key="island-closed"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
                className="flex items-center gap-2.5 px-2.5 py-1.5"
              >
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  aria-expanded={false}
                  aria-label="Expand navigation island"
                  className="flex items-center gap-2.5 pl-0.5 pr-2 py-0.5 rounded-full hover:bg-white/45 transition-colors cursor-pointer"
                >
                  <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#A64B2A] to-[#C8643E] flex items-center justify-center shadow-[0_4px_12px_rgba(166,75,42,0.35)] border border-white/50">
                    <BookOpen className="w-3.5 h-3.5 text-[#FBF8F1]" />
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] border-2 border-white" />
                  </div>

                  <span className="font-serif font-bold text-sm tracking-tight text-[#2B231D]">
                    Orion
                  </span>

                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/55 border border-white/80 text-[#A64B2A] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                    <span>{activeItem.label}</span>
                    <ChevronDown className="w-3 h-3 opacity-80" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGo(authDestination);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    isAuthRoute
                      ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                      : 'bg-white/60 hover:bg-white/85 text-[#2B231D] border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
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
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenInquiryModal();
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#A64B2A]/90 hover:bg-[#8E3E21] backdrop-blur-md border border-white/40 text-[#FBF8F1] text-xs font-semibold shadow-[0_4px_14px_rgba(166,75,42,0.28)] transition-colors cursor-pointer"
                >
                  <span>Inquire</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ) : (
              /* ── OPEN / EXPANDED GLASS DYNAMIC ISLAND ── */
              <motion.div
                key="island-open"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                className="px-3.5 py-2"
              >
                <div className="flex items-center gap-2">
                  {/* Brand */}
                  <button
                    type="button"
                    onClick={() => handleGo('/')}
                    className="flex items-center gap-2 pl-0.5 pr-2 py-0.5 rounded-full hover:bg-white/45 transition-colors cursor-pointer shrink-0"
                  >
                    <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#A64B2A] to-[#C8643E] flex items-center justify-center border border-white/50">
                      <BookOpen className="w-3.5 h-3.5 text-[#FBF8F1]" />
                    </div>
                    <span className="font-serif font-bold text-sm text-[#2B231D]">
                      Orion
                    </span>
                  </button>

                  {/* Frosted Glass Navigation Links */}
                  <nav
                    onMouseLeave={() => setHoveredPath(null)}
                    className="flex items-center justify-center gap-1 px-0.5"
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
                          onMouseEnter={() => setHoveredPath(item.path)}
                          className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'text-[#FBF8F1] font-semibold'
                              : 'text-[#2B231D]/85 hover:text-[#2B231D]'
                          }`}
                        >
                          {isHovered && !isActive && (
                            <motion.span
                              layoutId="island-hover-bg"
                              transition={ISLAND_SPRING}
                              className="absolute inset-0 rounded-full bg-white/60 border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] -z-10"
                            />
                          )}
                          {isActive && (
                            <motion.span
                              layoutId="island-active-bg"
                              transition={ISLAND_SPRING}
                              className="absolute inset-0 rounded-full bg-[#A64B2A]/90 border border-white/35 shadow-[0_4px_12px_rgba(166,75,42,0.3)] -z-10"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>

                  {/* Desktop Sign In & Inquire CTAs */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGo(authDestination)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        isAuthRoute
                          ? 'bg-[#A64B2A]/90 text-[#FBF8F1] border-white/40'
                          : 'bg-white/60 hover:bg-white/85 text-[#2B231D] border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
                      }`}
                    >
                      {isAdmin ? (
                        <Shield className="w-3.5 h-3.5" />
                      ) : (
                        <User className="w-3.5 h-3.5" />
                      )}
                      <span>{authButtonLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onOpenInquiryModal();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#2B231D]/85 hover:bg-[#2B231D] backdrop-blur-md border border-white/35 text-[#FBF8F1] text-xs font-semibold shadow-[0_4px_14px_rgba(43,35,29,0.22)] transition-colors cursor-pointer"
                    >
                      <span>Inquire</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </header>
  );
};
