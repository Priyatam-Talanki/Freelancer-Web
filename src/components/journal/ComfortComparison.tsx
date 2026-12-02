import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { XCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { ParallaxLayer } from './MultiLayerParallaxBackdrop';

export const ComfortComparison: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const bgTextX = useTransform(smooth, [0, 1], [-60, 60]);

  const clunkyPoints = [
    'Tiny grey text on pitch-black screens that strains the eyes',
    'Confusing popups, hidden burger menus, and slow heavy 3D gimmicks',
    'Vague “Contact Sales” forms with hidden pricing and weeks of waiting',
    'Lags or drains battery on everyday mobile phones',
  ];

  const workshopPoints = [
    'Warm paper-and-ink contrast that feels effortless to read at any age',
    'Clear chapter links visible right away on both phone and PC',
    'Upfront fixed INR rates (from ₹5,000) and 1-tap WhatsApp chat',
    'Lightweight, silky-smooth pages that open fast even on 4G mobile data',
  ];

  return (
    <section
      ref={sectionRef}
      className="py-18 sm:py-24 bg-[#EDE5D5]/55 border-y border-[#D8CCB8] relative overflow-hidden"
    >
      {/* Deep Horizontal-Drifting Watermark */}
      <motion.div
        aria-hidden="true"
        style={{ x: bgTextX, willChange: 'transform' }}
        className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-serif italic font-bold text-[120px] sm:text-[210px] text-[#8A7B6D]/[0.05] whitespace-nowrap leading-none"
      >
        Human First • Calm Design
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ParallaxLayer offset={16} className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full warm-glass-pill text-xs font-mono uppercase tracking-wider text-[#A64B2A] font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why Comfort Matters</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B231D] tracking-tight mb-3">
            Built for real people,{' '}
            <span className="italic text-[#A64B2A] font-semibold">not just tech insiders.</span>
          </h2>
          <p className="font-editorial text-sm sm:text-base text-[#5E5146] leading-relaxed">
            When a customer opens your website, they should feel welcomed—never lost.
          </p>
        </ParallaxLayer>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto items-stretch">
          {/* Receding Mid-Back Layer: Typical Clunky Site */}
          <ParallaxLayer offset={-20} className="flex">
            <div className="w-full rounded-2xl p-6 sm:p-8 bg-[#EAE2D3]/85 border border-[#D5C8B2] flex flex-col justify-between">
              <div>
                <span className="inline-block font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded bg-[#D8CCB8]/70 text-[#5E5146] font-bold mb-4">
                  Typical Flashy Tech Site
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#5E5146] mb-5">
                  Looks futuristic, feels exhausting
                </h3>
                <ul className="space-y-3.5">
                  {clunkyPoints.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-[#5E5146] leading-relaxed"
                    >
                      <XCircle className="w-4 h-4 text-[#A64B2A]/80 shrink-0 mt-1" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ParallaxLayer>

          {/* Elevated Foreground Layer: The Webwright Standard */}
          <ParallaxLayer offset={32} className="flex">
            <div className="w-full warm-glass-card rounded-2xl p-6 sm:p-8 border-2 border-[#2F5233]/40 shadow-book flex flex-col justify-between">
              <div>
                <span className="inline-block font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded bg-[#E5EFE6] text-[#2F5233] font-bold mb-4">
                  The Webwright Standard
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B231D] mb-5">
                  Warm, fast &amp; welcoming on every screen
                </h3>
                <ul className="space-y-3.5">
                  {workshopPoints.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-[#2B231D] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#2F5233] shrink-0 mt-1" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
};
