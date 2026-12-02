import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

export interface ParallaxLayerProps {
  children: React.ReactNode;
  /** Vertical travel in pixels from bottom-of-viewport to top-of-viewport (positive = moves up faster, negative = lags behind) */
  offset?: number;
  /** Optional subtle rotation in degrees across scroll */
  rotate?: number;
  className?: string;
}

/**
 * Reusable GPU-composited Parallax Depth Layer.
 * Automatically moderates amplitude on narrow mobile screens so stacked cards never collide,
 * while keeping unmistakable multi-plane depth on both PC and phone.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  offset = 36,
  rotate = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [mobileScale, setMobileScale] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 0.45 : 1
  );

  useEffect(() => {
    const onResize = () => {
      setMobileScale(window.innerWidth < 768 ? 0.45 : 1);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  const effectiveOffset = offset * mobileScale;
  const y = useTransform(smoothProgress, [0, 1], [effectiveOffset, -effectiveOffset]);
  const r = useTransform(
    smoothProgress,
    [0, 1],
    [-rotate * mobileScale, rotate * mobileScale]
  );

  return (
    <motion.div
      ref={ref}
      style={{ y, rotate: rotate !== 0 ? r : undefined, willChange: 'transform' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Global 3-Depth Ambient Workshop Parallax Backdrop.
 * Sits in fixed GPU layers behind all page content (`pointer-events-none z-0`)
 * so it never interferes with sticky elements while giving continuous spatial depth.
 */
export const MultiLayerParallaxBackdrop: React.FC = () => {
  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
  });

  // Plane 1: Deep Slow Horizon Layer (0.08x)
  const deepY = useTransform(smoothY, (v) => -v * 0.08);

  // Plane 2: Mid-Back Botanical & Drafting Layer (0.18x)
  const midY = useTransform(smoothY, (v) => -v * 0.18);
  const midRotate = useTransform(smoothY, (v) => (v * 0.008) % 360);

  // Plane 3: Near-Margin Stationery Marks Layer (0.30x)
  const nearY = useTransform(smoothY, (v) => -v * 0.3);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* ── PLANE 1: DEEP SUNLIT WATERMARK & DRAFTING ARCS (SLOWEST) ── */}
      <motion.div
        style={{ y: deepY, willChange: 'transform' }}
        className="absolute inset-x-0 top-0 h-[320vh]"
      >
        <div className="absolute top-[8vh] -left-24 w-[420px] h-[420px] rounded-full bg-[#C28B37]/12 blur-3xl" />
        <div className="absolute top-[75vh] -right-28 w-[480px] h-[480px] rounded-full bg-[#A64B2A]/10 blur-3xl" />
        <div className="absolute top-[155vh] left-1/4 w-[440px] h-[440px] rounded-full bg-[#2F5233]/09 blur-3xl" />
        <div className="absolute top-[235vh] -right-20 w-[400px] h-[400px] rounded-full bg-[#C28B37]/12 blur-3xl" />

        {/* Faint Giant Architectural Compass Circles */}
        <svg
          viewBox="0 0 600 600"
          className="absolute top-[24vh] -right-36 w-[440px] h-[440px] sm:w-[580px] sm:h-[580px] text-[#8A7B6D]/[0.09]"
          fill="none"
        >
          <circle cx="300" cy="300" r="260" stroke="currentColor" strokeWidth="1.2" strokeDasharray="8 8" />
          <circle cx="300" cy="300" r="195" stroke="currentColor" strokeWidth="1" />
          <line x1="40" y1="300" x2="560" y2="300" stroke="currentColor" strokeWidth="0.8" />
          <line x1="300" y1="40" x2="300" y2="560" stroke="currentColor" strokeWidth="0.8" />
        </svg>

        <svg
          viewBox="0 0 600 600"
          className="absolute top-[168vh] -left-44 w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] text-[#A64B2A]/[0.07]"
          fill="none"
        >
          <circle cx="300" cy="300" r="250" stroke="currentColor" strokeWidth="1.2" strokeDasharray="10 6" />
          <circle cx="300" cy="300" r="170" stroke="currentColor" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* ── PLANE 2: MIDGROUND BOTANICAL LEAVES & POSTAGE RINGS (MEDIUM) ── */}
      <motion.div
        style={{ y: midY, willChange: 'transform' }}
        className="absolute inset-x-0 top-0 h-[400vh]"
      >
        {/* Botanical Sprig Silhouette — Left Margin */}
        <motion.svg
          style={{ rotate: midRotate }}
          viewBox="0 0 120 120"
          className="absolute top-[42vh] left-3 sm:left-10 w-16 h-16 sm:w-24 sm:h-24 text-[#2F5233]/[0.11]"
          fill="none"
        >
          <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
          <circle cx="60" cy="60" r="36" stroke="currentColor" strokeWidth="1" />
          <path d="M60 28 C72 44, 72 76, 60 92 C48 76, 48 44, 60 28Z" stroke="currentColor" strokeWidth="1.3" />
        </motion.svg>

        {/* Vintage Postmark Cancellation Waves — Right Margin */}
        <svg
          viewBox="0 0 220 90"
          className="absolute top-[115vh] right-2 sm:right-10 w-32 sm:w-48 h-16 text-[#A64B2A]/[0.11]"
          fill="none"
        >
          <circle cx="42" cy="45" r="32" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="42" cy="45" r="24" stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" />
          <path d="M84 26 Q108 18, 132 26 T180 26 T216 26" stroke="currentColor" strokeWidth="1.5" />
          <path d="M84 45 Q108 37, 132 45 T180 45 T216 45" stroke="currentColor" strokeWidth="1.5" />
          <path d="M84 64 Q108 56, 132 64 T180 64 T216 64" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        {/* Botanical Leaf — Right Margin Lower */}
        <svg
          viewBox="0 0 140 180"
          className="absolute top-[210vh] right-4 sm:right-14 w-20 sm:w-28 h-28 text-[#2F5233]/[0.10]"
          fill="none"
        >
          <path d="M70 165 Q68 90 70 20" stroke="currentColor" strokeWidth="1.5" />
          <path d="M70 130 Q35 110 38 82 Q65 95 70 130Z" stroke="currentColor" strokeWidth="1.3" />
          <path d="M70 105 Q105 85 102 57 Q75 70 70 105Z" stroke="currentColor" strokeWidth="1.3" />
          <path d="M70 75 Q40 55 44 30 Q68 44 70 75Z" stroke="currentColor" strokeWidth="1.3" />
        </svg>

        {/* Second Postmark — Left Margin Lower */}
        <svg
          viewBox="0 0 220 90"
          className="absolute top-[295vh] left-2 sm:left-12 w-32 sm:w-44 h-16 text-[#8A7B6D]/[0.12]"
          fill="none"
        >
          <circle cx="42" cy="45" r="30" stroke="currentColor" strokeWidth="1.5" />
          <path d="M82 32 Q106 24, 130 32 T178 32" stroke="currentColor" strokeWidth="1.4" />
          <path d="M82 54 Q106 46, 130 54 T178 54" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </motion.div>

      {/* ── PLANE 3: NEAR MARGIN REGISTRATION MARKS & FOLIO TICKS (FASTEST) ── */}
      <motion.div
        style={{ y: nearY, willChange: 'transform' }}
        className="hidden sm:block absolute inset-x-0 top-0 h-[480vh]"
      >
        {[28, 88, 148, 208, 268, 328, 388].map((vhPos, idx) => (
          <div
            key={vhPos}
            style={{ top: `${vhPos}vh` }}
            className={`absolute ${
              idx % 2 === 0 ? 'left-5' : 'right-5'
            } flex flex-col items-center gap-1.5 text-[#8A7B6D]/25 font-mono text-[10px]`}
          >
            <div className="w-3 h-[1px] bg-[#8A7B6D]/30" />
            <div className="w-[1px] h-6 bg-[#8A7B6D]/25" />
            <span>0{idx + 1}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};
