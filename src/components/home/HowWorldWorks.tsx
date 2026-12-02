import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  MessageSquare,
  FileText,
  Hammer,
  CheckCircle2,
  Rocket,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';
import { ParallaxLayer } from '../journal/MultiLayerParallaxBackdrop';

export interface HowWorldWorksProps {
  onRequestQuote: () => void;
}

export const HowWorldWorks: React.FC<HowWorldWorksProps> = ({ onRequestQuote }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const deepNumY = useTransform(smooth, [0, 1], [-75, 85]);

  const chapters = [
    {
      num: 'I',
      label: 'Step 01',
      title: 'A Simple Conversation',
      desc: 'Tell us about your business or idea over WhatsApp or our quick brief form. No technical language needed—just tell us what you want visitors to do.',
      icon: <MessageSquare className="w-5 h-5 text-[#A64B2A]" />,
      parallaxOffset: 30,
    },
    {
      num: 'II',
      label: 'Step 02',
      title: 'Clear Sketch & Fixed Quote',
      desc: 'We outline the pages, layout, timeline, and a locked INR price upfront so you know exactly what you are getting before any work starts.',
      icon: <FileText className="w-5 h-5 text-[#2F5233]" />,
      parallaxOffset: -18,
    },
    {
      num: 'III',
      label: 'Step 03',
      title: 'Careful Handcrafted Build',
      desc: 'We build your website page by page and share a live preview link as we go, so you can read every word and ask for adjustments anytime.',
      icon: <Hammer className="w-5 h-5 text-[#A64B2A]" />,
      parallaxOffset: 36,
    },
    {
      num: 'IV',
      label: 'Step 04',
      title: 'Phone & Speed Check',
      desc: 'We test every button, form, and page on mobile phones, tablets, and laptops to make sure it loads quickly and reads comfortably.',
      icon: <CheckCircle2 className="w-5 h-5 text-[#2F5233]" />,
      parallaxOffset: -16,
    },
    {
      num: 'V',
      label: 'Step 05',
      title: 'Smooth Launch & Ownership',
      desc: 'We connect your domain, publish your website live, and hand over full ownership of your code and files.',
      icon: <Rocket className="w-5 h-5 text-[#A64B2A]" />,
      parallaxOffset: 28,
    },
    {
      num: 'VI',
      label: 'Step 06',
      title: '1-Year Friendly Support',
      desc: 'Every website includes a full year of technical support—if you ever have a question or need a small update, you can message us directly.',
      icon: <HeartHandshake className="w-5 h-5 text-[#2F5233]" />,
      parallaxOffset: -22,
    },
  ];

  return (
    <section ref={sectionRef} id="process" className="py-20 sm:py-26 relative overflow-hidden">
      {/* Deep Parallax Roman Numeral Watermark */}
      <motion.div
        aria-hidden="true"
        style={{ y: deepNumY, willChange: 'transform' }}
        className="pointer-events-none select-none absolute top-8 left-4 sm:left-12 font-serif italic font-bold text-[150px] sm:text-[240px] text-[#2F5233]/[0.05] leading-none"
      >
        III
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Mid-Layer Header */}
        <ParallaxLayer offset={18} className="max-w-2xl mb-12 sm:mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
            Chapter III • Workshop Process
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-3">
            From your first note{' '}
            <span className="italic text-[#A64B2A] font-semibold">to launch day.</span>
          </h2>
          <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
            Six calm, predictable steps with zero jargon—so you always feel comfortable and in control.
          </p>
        </ParallaxLayer>

        {/* Multi-Depth 6-Step Field Notebook Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {chapters.map((step) => (
            <ParallaxLayer key={step.num} offset={step.parallaxOffset} className="flex">
              <div className="w-full index-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-dashed border-[#D8CCB8]">
                    <div className="w-10 h-10 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] flex items-center justify-center">
                      {step.icon}
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#8A7B6D] block">
                        {step.label}
                      </span>
                      <span className="font-serif text-lg font-bold text-[#A64B2A]">
                        Chapter {step.num}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#2B231D] mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#5E5146] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </ParallaxLayer>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={onRequestQuote}
            className="btn-workshop-primary px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Talk Through Your Timeline</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
