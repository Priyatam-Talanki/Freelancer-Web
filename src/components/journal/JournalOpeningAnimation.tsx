import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { PortfolioProject } from '../../types';
import { preloadAllBookFrames } from './bookFrameCache';

export interface JournalOpeningAnimationProps {
  projects?: PortfolioProject[];
  onFinish: () => void;
}

/**
 * Startup Pre-Render & Welcome Loading Screen.
 * Pre-renders every 3D book page frame, texture, and bump map into memory before
 * revealing the site so mobile & desktop scroll-driven book animations render
 * instantaneously with zero blank frames or main-thread stalls.
 */
export const JournalOpeningAnimation: React.FC<JournalOpeningAnimationProps> = ({
  projects = [],
  onFinish,
}) => {
  const [leaving, setLeaving] = useState(false);
  const [progressPct, setProgressPct] = useState(8);
  const [statusLabel, setStatusLabel] = useState('Preparing studio frames…');
  const finishedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let tLeave: number | undefined;
    let tDone: number | undefined;

    const triggerFinish = () => {
      if (cancelled || finishedRef.current) return;
      finishedRef.current = true;
      setProgressPct(100);
      setStatusLabel('Ready');
      tLeave = window.setTimeout(() => {
        if (!cancelled) setLeaving(true);
      }, 180);
      tDone = window.setTimeout(() => {
        if (!cancelled) onFinish();
      }, 620);
    };

    // Safety cap: never block the user for more than 6s even on slow mobile networks
    const tSafety = window.setTimeout(triggerFinish, 6000);

    const startTime = performance.now();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    preloadAllBookFrames(projects, ({ pct, label }) => {
      if (cancelled) return;
      setProgressPct((prev) => Math.max(prev, pct));
      setStatusLabel(label);
    })
      .then(() => {
        if (cancelled) return;
        const elapsed = performance.now() - startTime;
        const minDisplayMs = prefersReduced ? 150 : 650;
        const remaining = Math.max(0, minDisplayMs - elapsed);
        window.setTimeout(triggerFinish, remaining);
      })
      .catch(() => {
        triggerFinish();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(tSafety);
      if (tLeave) window.clearTimeout(tLeave);
      if (tDone) window.clearTimeout(tDone);
    };
  }, [projects, onFinish]);

  return (
    <motion.div
      onClick={() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinish();
        }
      }}
      initial={{ opacity: 1, y: 0 }}
      animate={leaving ? { opacity: 0, y: '-4%' } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[130] bg-[#FBF8F1] flex flex-col items-center justify-center px-6 select-none cursor-pointer"
      aria-live="polite"
      aria-label="Loading Orion studio frames"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center max-w-xs w-full"
      >
        <div className="w-11 h-11 rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center shadow-sm mb-4">
          <BookOpen className="w-5 h-5" />
        </div>

        <span className="font-serif text-2xl sm:text-3xl font-bold text-[#2B231D] tracking-tight">
          Orion
        </span>

        <span className="font-editorial italic text-sm text-[#5E5146] mt-1.5">
          Handcrafted websites, made to feel like home.
        </span>

        {/* Live Frame Pre-Render Progress Bar */}
        <div className="w-48 h-[3px] bg-[#E3D7C3] rounded-full overflow-hidden mt-6">
          <div
            className="h-full bg-[#A64B2A] transition-[width] duration-150 ease-out rounded-full"
            style={{ width: `${Math.min(100, Math.max(8, progressPct))}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-mono text-[#8A7B6D]">
          <span>{statusLabel}</span>
          <span className="text-[#A64B2A] font-bold">{progressPct}%</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
