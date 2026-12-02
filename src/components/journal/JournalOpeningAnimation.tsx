import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

export interface JournalOpeningAnimationProps {
  onFinish: () => void;
}

/**
 * Calm, minimal, single-motion Welcome Opening Animation.
 * Gently reveals the studio mark with a smooth hairline sweep, then glides up cleanly.
 */
export const JournalOpeningAnimation: React.FC<JournalOpeningAnimationProps> = ({
  onFinish,
}) => {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onFinish();
      return;
    }

    const tLeave = window.setTimeout(() => setLeaving(true), 1050);
    const tDone = window.setTimeout(() => onFinish(), 1550);

    return () => {
      window.clearTimeout(tLeave);
      window.clearTimeout(tDone);
    };
  }, [onFinish]);

  return (
    <motion.div
      onClick={onFinish}
      initial={{ opacity: 1, y: 0 }}
      animate={
        leaving
          ? { opacity: 0, y: '-4%' }
          : { opacity: 1, y: 0 }
      }
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[130] bg-[#FBF8F1] flex flex-col items-center justify-center px-6 select-none cursor-pointer"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center max-w-xs"
      >
        <div className="w-11 h-11 rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center shadow-sm mb-4">
          <BookOpen className="w-5 h-5" />
        </div>

        <span className="font-serif text-2xl sm:text-3xl font-bold text-[#2B231D] tracking-tight">
          Webwright Studio
        </span>

        <span className="font-editorial italic text-sm text-[#5E5146] mt-1.5">
          Handcrafted websites, made to feel like home.
        </span>

        {/* Single smooth hairline sweep */}
        <div className="w-36 h-[2px] bg-[#E3D7C3] rounded-full overflow-hidden mt-6">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="w-full h-full bg-[#A64B2A]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
