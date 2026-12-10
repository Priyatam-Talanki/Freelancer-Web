import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import {
  Camera,
  GraduationCap,
  Warehouse,
  UserCheck,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { smoothScrollTo } from '../lib/smoothScroll';
import { prefetchRoute } from '../lib/routePrefetch';

export interface TemplatesPageProps {
  onRequestCustom: (plan?: string) => void;
}

const FRAMER_3D_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 40,
  mass: 2,
  delay: 0,
};

interface Vertical3DCardItem {
  slug: 'gallery' | 'erp' | 'inventory' | 'portfolio';
  name: string;
  shortDesc: string;
  emblemIcon: React.ReactNode;
  sleeveBg: string;
  rimBorder: string;
  scrollStop: number;
}

const VERTICAL_3D_CARDS: Vertical3DCardItem[] = [
  {
    slug: 'gallery',
    name: 'Photo-Thread Gallery',
    shortDesc: 'Continuous 3D red thread, optical depth-of-field blur & 3D Exploded View.',
    emblemIcon: <Camera className="w-6 h-6 text-amber-200/90" />,
    sleeveBg: 'linear-gradient(160deg, #1E1410 0%, #4A2118 55%, #7C2D12 100%)',
    rimBorder: 'rgba(253, 230, 138, 0.28)',
    scrollStop: 0.2,
  },
  {
    slug: 'erp',
    name: 'College ERP',
    shortDesc: 'Attendance roll call, department filters, timetables, fees & CGPA portal.',
    emblemIcon: <GraduationCap className="w-6 h-6 text-indigo-200/90" />,
    sleeveBg: 'linear-gradient(160deg, #12102E 0%, #2B266E 55%, #4338CA 100%)',
    rimBorder: 'rgba(199, 210, 254, 0.30)',
    scrollStop: 0.4,
  },
  {
    slug: 'inventory',
    name: 'Inventory Management',
    shortDesc: 'Real-time Stock In/Out controls, low-stock alerts & live ₹ valuation.',
    emblemIcon: <Warehouse className="w-6 h-6 text-emerald-200/90" />,
    sleeveBg: 'linear-gradient(160deg, #06251C 0%, #0A523D 55%, #057A55 100%)',
    rimBorder: 'rgba(167, 243, 208, 0.28)',
    scrollStop: 0.6,
  },
  {
    slug: 'portfolio',
    name: '3D Motion Portfolio',
    shortDesc: 'Multi-camera navy-to-ocean rig, 4-star wipe & interactive Three.js 3D models.',
    emblemIcon: <UserCheck className="w-6 h-6 text-sky-200/90" />,
    sleeveBg: 'linear-gradient(160deg, #040D21 0%, #093064 55%, #0E6BA8 100%)',
    rimBorder: 'rgba(186, 230, 253, 0.32)',
    scrollStop: 0.8,
  },
];

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ onRequestCustom }) => {
  const navigate = useNavigate();
  const runwayRef = useRef<HTMLDivElement>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [scrollIdx, setScrollIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Starts in straight resting stack -> reveals each card vertically -> folds back to stack at end
  useMotionValueEvent(smoothP, 'change', (p) => {
    let next: number | null = null;
    if (p >= 0.11 && p < 0.3) next = 0;
    else if (p >= 0.3 && p < 0.49) next = 1;
    else if (p >= 0.49 && p < 0.68) next = 2;
    else if (p >= 0.68 && p <= 0.88) next = 3;
    else next = null;

    setScrollIdx((prev) => (prev !== next ? next : prev));
  });

  const activeIdx = hoveredIdx !== null ? hoveredIdx : scrollIdx;

  const jumpToVariant = (targetStop: number) => {
    const el = runwayRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const topAbs = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    smoothScrollTo(topAbs + targetStop * scrollable);
  };

  const stepY = isMobile ? 86 : 106;
  const cardHeight = isMobile ? 196 : 234;
  const stackContainerHeight = stepY * (VERTICAL_3D_CARDS.length - 1) + cardHeight;

  // Prefetch the currently highlighted template route so opening it is instant
  useEffect(() => {
    if (activeIdx === null) return;
    const activeCard = VERTICAL_3D_CARDS[activeIdx];
    if (activeCard) {
      prefetchRoute(`/templates/${activeCard.slug}`);
    }
  }, [activeIdx]);

  return (
    <section className="py-6 sm:py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight">
              Live{' '}
              <span className="italic text-[#A64B2A] font-semibold">Templates.</span>
            </h1>
            <p className="font-editorial text-xs sm:text-sm text-[#5E5146] mt-1">
              Select any edition below to experience it live.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRequestCustom('Custom Template Build')}
            className="btn-workshop-secondary self-start sm:self-auto px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
          >
            Request Custom Build
          </button>
        </div>
      </div>

      {/* Straight Front-Facing Vertical 3D Stack (rotateY: 0 -> zero diagonal slant, zero tags or scrollbars) */}
      <div ref={runwayRef} className="relative h-[380vh]">
        <div className="sticky top-[4.6rem] sm:top-[5rem] min-h-[calc(100dvh-5.2rem)] flex items-center justify-center px-4 sm:px-6">
          <div
            className="relative w-[310px] sm:w-[440px] lg:w-[500px] mx-auto select-none"
            style={{ height: `${stackContainerHeight}px` }}
          >
            {VERTICAL_3D_CARDS.map((card, idx) => {
              const isThisActive = activeIdx === idx;
              const someoneElseActive = activeIdx !== null && activeIdx !== idx;

              const baseTop = idx * stepY;
              const partOffsetY =
                activeIdx === null
                  ? 0
                  : idx < activeIdx
                    ? -28
                    : idx > activeIdx
                      ? 36
                      : 0;

              const zIndex = isThisActive ? 40 : idx + 1;

              return (
                <motion.div
                  key={card.slug}
                  onMouseEnter={() => {
                    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
                      setHoveredIdx(idx);
                    }
                  }}
                  onMouseLeave={() => {
                    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
                      setHoveredIdx(null);
                    }
                  }}
                  onClick={() => {
                    if (isThisActive) {
                      navigate(`/templates/${card.slug}`);
                    } else {
                      jumpToVariant(card.scrollStop);
                    }
                  }}
                  initial={false}
                  animate={{
                    y: baseTop + partOffsetY,
                    // Straight front-facing 3D pitch ONLY (rotateY: 0 -> completely straight, never diagonal!)
                    rotateX: isThisActive ? 0 : -14,
                    rotateY: 0,
                    scale: isThisActive ? (isMobile ? 1.05 : 1.12) : 0.96,
                  }}
                  transition={FRAMER_3D_SPRING}
                  style={{
                    top: 0,
                    left: 0,
                    right: 0,
                    height: `${cardHeight}px`,
                    zIndex,
                    transformPerspective: 1200,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                  className="absolute mx-auto w-full rounded-[18px] cursor-pointer"
                >
                  <motion.div
                    initial={false}
                    animate={{
                      filter: someoneElseActive ? 'brightness(0.5)' : 'brightness(1)',
                    }}
                    transition={FRAMER_3D_SPRING}
                    style={{
                      background: card.sleeveBg,
                      borderColor: card.rimBorder,
                    }}
                    className="relative w-full h-full rounded-[18px] border shadow-[0_18px_44px_rgba(24,18,14,0.32)] overflow-hidden p-5 sm:p-6 flex flex-col justify-between text-white"
                  >
                    {/* Minimalist Top Title (Clean, zero badge/tag clutter) */}
                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <h2 className="font-serif font-bold text-lg sm:text-xl text-white tracking-tight">
                        {card.name}
                      </h2>
                      <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                        {card.emblemIcon}
                      </div>
                    </div>

                    {/* Frosted Bottom Reveal Overlay (Exact Framer blur mask fade-in) */}
                    <motion.div
                      initial={false}
                      animate={{ opacity: isThisActive ? 1 : 0 }}
                      transition={FRAMER_3D_SPRING}
                      style={{
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)',
                        background:
                          'linear-gradient(180deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.78) 55%, rgba(0, 0, 0, 0.92) 100%)',
                      }}
                      className="absolute inset-0 rounded-[17px] z-20 p-5 sm:p-6 flex flex-col justify-end"
                    >
                      <p className="text-xs sm:text-sm text-white/90 font-light leading-relaxed mb-3.5">
                        {card.shortDesc}
                      </p>

                      <div
                        className={`flex items-center gap-2.5 ${
                          isThisActive ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/templates/${card.slug}`);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A64B2A] hover:bg-[#8E3E21] text-[#FBF8F1] text-xs font-semibold shadow-md transition-colors cursor-pointer"
                        >
                          <span>Open Template</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRequestCustom(`${card.name} Template`);
                          }}
                          className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Inquire
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
