import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { smoothScrollTo } from '../../lib/smoothScroll';

/**
 * Top Reading Progress Ribbon + Bottom Floating Quick-Reach Pill
 * Smoothly works on both mobile phones and desktop without blocking content.
 */
export const QuickReachPill: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const [showFloating, setShowFloating] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowFloating(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleWhatsApp = () => {
    const text = encodeURIComponent("Hi Webwright Studio, I'd like to discuss a website project.");
    window.open(`https://wa.me/918977442978?text=${text}`, '_blank');
  };

  const scrollToTop = () => {
    smoothScrollTo(0);
  };

  return (
    <>
      {/* Subtle Top Reading Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233] origin-left z-[60] pointer-events-none"
      />

      {/* Bottom-Right Floating Glass Quick-Reach Pill */}
      <AnimatePresence>
        {showFloating && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 p-1.5 rounded-full warm-glass-island"
          >
            <button
              type="button"
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-xs font-semibold transition-colors cursor-pointer"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              className="w-8 h-8 rounded-full bg-[#FBF8F1] border border-[#D8CCB8] hover:border-[#A64B2A] text-[#2B231D] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll back to top"
              title="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#A64B2A]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
