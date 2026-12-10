import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { smoothScrollTo } from '../../lib/smoothScroll';

export interface RobloxHeroProps {
  onStartProject: () => void;
  onExploreServices: () => void;
}

export const RobloxHero: React.FC<RobloxHeroProps> = ({
  onStartProject,
  onExploreServices,
}) => {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);

  // 4-Layer Smooth Spring-Driven Multi-Layer Parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.35,
  });

  // Layer 1 (Deepest): Giant faint serif watermark & warm sunlit aura
  const deepWatermarkY = useTransform(smoothScroll, [0, 1], [0, 135]);
  const deepWatermarkScale = useTransform(smoothScroll, [0, 1], [1, 1.08]);

  // Layer 3 (Mid-Content): Editorial headline & buttons
  const leftTextY = useTransform(smoothScroll, [0, 1], [0, -48]);

  // Layer 4 (Near Foreground): Right 3D Journal Card
  const rightCardY = useTransform(smoothScroll, [0, 1], [0, 68]);

  const chapters = [
    { num: '01', label: 'Work Book', path: '/portfolio' },
    { num: '02', label: 'Live Templates', path: '/templates' },
    { num: '03', label: 'Services', path: '/services' },
    { num: '04', label: 'Our Process', path: '/process' },
    { num: '05', label: 'Pricing', path: '/pricing' },
    { num: '06', label: 'Contact', path: '/contact' },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative py-14 sm:py-20 lg:py-26 overflow-hidden border-b border-[#D8CCB8]"
    >
      {/* ── LAYER 1 (DEEP): Oversized Serif Watermark & Sunlit Glow ── */}
      <motion.div
        aria-hidden="true"
        style={{ y: deepWatermarkY, scale: deepWatermarkScale, willChange: 'transform' }}
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <span className="font-serif italic font-bold text-[220px] sm:text-[340px] lg:text-[420px] text-[#C28B37]/[0.055] leading-none tracking-tighter">
          Craft
        </span>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* ── LAYER 3 (MID-CONTENT): Editorial Welcome Column ── */}
          <motion.div
            style={{ y: leftTextY, willChange: 'transform' }}
            className="lg:col-span-7 space-y-6"
          >
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#2B231D] leading-[1.12] tracking-tight"
            >
              Handcrafted websites,{' '}
              <span className="relative inline-block italic text-[#A64B2A] font-semibold">
                made to feel like home.
                <motion.svg
                  viewBox="0 0 300 12"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-3 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M2 8.5C75 3.5 210 2.5 298 7.5"
                    stroke="#C28B37"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: 'easeOut' }}
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: 'easeOut' }}
              className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed max-w-2xl"
            >
              Not everyone wants a flashy, confusing website. We design warm, readable, fast-loading websites and online stores that your customers of every age can understand and trust right away.
            </motion.p>

            {/* Clear Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: 'easeOut' }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2"
            >
              <button
                type="button"
                onClick={onStartProject}
                className="btn-workshop-primary px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Start a Project Conversation</span>
              </button>

              <button
                type="button"
                onClick={() => smoothScrollTo('#portfolio', { offset: -20 })}
                className="btn-workshop-secondary px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#A64B2A]" />
                <span>Scroll to the Work Book</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Honest Workshop Guarantees */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.48 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-dashed border-[#D8CCB8]"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5E5146]">
                <CheckCircle2 className="w-4 h-4 text-[#2F5233] shrink-0" />
                <span>Packages from ₹5,000</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5E5146]">
                <ShieldCheck className="w-4 h-4 text-[#2F5233] shrink-0" />
                <span>1-Year Support Included</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5E5146]">
                <CheckCircle2 className="w-4 h-4 text-[#2F5233] shrink-0" />
                <span>Direct Founder Chat</span>
              </div>
            </motion.div>
          </motion.div>

          {/* ── LAYER 4 (FOREGROUND): Quick Navigation Card ── */}
          <motion.div
            style={{ y: rightCardY, willChange: 'transform' }}
            className="lg:col-span-5 book-perspective relative"
          >
            <motion.div
              initial={{ opacity: 0, rotateY: -12, y: 18 }}
              animate={{ opacity: 1, rotateY: 0, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
              style={{ transformOrigin: 'left center' }}
            >
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 translate-x-2.5 translate-y-2.5 bg-[#E5DAC7]/80 border border-[#CBBFA9] rounded-2xl"
              />

              <div className="relative warm-glass-card rounded-2xl shadow-book overflow-hidden">
                <div className="p-6 sm:p-7 notebook-ruled">
                  <p className="font-serif text-xl font-bold text-[#2B231D] mb-1">
                    Explore Orion
                  </p>
                  <p className="font-editorial text-xs text-[#8A7B6D] mb-5">
                    Select a section below to jump straight in:
                  </p>

                  <div className="space-y-2">
                    {chapters.map((ch, idx) => (
                      <motion.button
                        key={ch.num}
                        type="button"
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.35, delay: 0.35 + idx * 0.07 }}
                        onClick={() => {
                          navigate(ch.path);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full group flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#FBF8F1]/85 backdrop-blur-sm border border-[#E3D7C3] hover:border-[#A64B2A] hover:bg-[#F4E5DC]/50 transition-all text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-serif font-bold text-sm text-[#A64B2A] w-7">
                            {ch.num}.
                          </span>
                          <span className="text-sm font-medium text-[#2B231D] group-hover:text-[#A64B2A] transition-colors">
                            {ch.label}
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#8A7B6D] group-hover:text-[#A64B2A] group-hover:translate-x-1 transition-all" />
                      </motion.button>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-dashed border-[#D8CCB8] flex items-center justify-between text-xs text-[#8A7B6D]">
                    <span className="font-editorial italic">
                      No middlemen. Straight to the maker.
                    </span>
                    <button
                      type="button"
                      onClick={onExploreServices}
                      className="font-mono text-[#A64B2A] font-bold hover:underline cursor-pointer"
                    >
                      Services →
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
