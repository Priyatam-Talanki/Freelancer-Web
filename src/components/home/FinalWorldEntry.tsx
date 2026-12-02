import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, ShieldCheck, Feather, Heart } from 'lucide-react';
import { ParallaxLayer } from '../journal/MultiLayerParallaxBackdrop';

export interface FinalWorldEntryProps {
  onStartProject: () => void;
  onExploreWork: () => void;
}

export const FinalWorldEntry: React.FC<FinalWorldEntryProps> = ({
  onStartProject,
  onExploreWork,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const backSheetY = useTransform(smooth, [0, 1], [-35, 35]);
  const backSheetRotate = useTransform(smooth, [0, 1], [-2.5, 1.5]);

  return (
    <section ref={sectionRef} id="about" className="py-20 sm:py-26 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Mid-Back Tilted Stacked Kraft Sheet (Moves in Opposing Parallax) */}
        <motion.div
          aria-hidden="true"
          style={{ y: backSheetY, rotate: backSheetRotate, willChange: 'transform' }}
          className="hidden sm:block absolute inset-3 bg-[#E3D6C1]/80 border border-[#CBBFA9] rounded-3xl pointer-events-none"
        />

        {/* Foreground Maker's Pledge Letter */}
        <ParallaxLayer offset={28} className="relative z-10">
          <div className="journal-sheet rounded-2xl sm:rounded-3xl overflow-hidden shadow-book">
            <div className="bg-[#EDE5D5]/90 border-b border-[#D8CCB8] px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#5E5146]">
                <Feather className="w-4 h-4 text-[#A64B2A]" />
                <span>A Note From the Workshop</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#2F5233]">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Source Code Ownership</span>
              </div>
            </div>

            <div className="p-7 sm:p-12 text-center sm:text-left space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] leading-tight">
                Every website is built by hand,{' '}
                <span className="italic text-[#A64B2A] font-semibold">
                  never rushed off an assembly line.
                </span>
              </h2>

              <p className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed">
                Too many websites today feel cold, confusing, or over-engineered. At Webwright Studio, we believe the best website is one that makes every visitor—whether they are 18 or 70—feel welcome, informed, and confident reaching out to you.
              </p>

              <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
                We take on a focused number of projects at a time so you always speak directly with the person designing and coding your site. No account managers, no surprise bills, and a full year of support after launch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-dashed border-[#D8CCB8]">
                <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3]">
                  <p className="font-serif font-bold text-[#2B231D] mb-1">Plain English</p>
                  <p className="text-xs text-[#5E5146] leading-relaxed">
                    Clear updates without confusing tech jargon.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3]">
                  <p className="font-serif font-bold text-[#2B231D] mb-1">Built for All Phones</p>
                  <p className="text-xs text-[#5E5146] leading-relaxed">
                    Fast, lightweight pages that work smoothly even on slow connections.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3]">
                  <p className="font-serif font-bold text-[#2B231D] mb-1">Always Reachable</p>
                  <p className="text-xs text-[#5E5146] leading-relaxed">
                    Direct WhatsApp access straight to your developer.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E3D7C3]">
                <div className="flex items-center gap-2 font-editorial italic text-sm text-[#8A7B6D]">
                  <Heart className="w-4 h-4 text-[#A64B2A]" />
                  <span>Warmly, Webwright Studio</span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onStartProject}
                    className="btn-workshop-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Start Your Project</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onExploreWork}
                    className="btn-workshop-secondary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#A64B2A]" />
                    <span>Open Work Book</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
};
