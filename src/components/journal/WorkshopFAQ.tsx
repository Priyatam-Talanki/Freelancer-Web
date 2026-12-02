import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'How long will it take to launch my website?',
    a: 'Starter Launch websites (1–3 pages) typically take 4–6 days. Business websites (5–7 pages) take 7–10 days, and Online Stores or Custom Web Apps take 2–6 weeks depending on features. We share a live preview link so you can watch progress comfortably.',
  },
  {
    q: 'Do I have to write all the text and prepare technical details myself?',
    a: 'Not at all! Just tell us about your business in plain words over WhatsApp or phone. We help organize your pages, polish your headings and descriptions, and guide you on photos so everything looks cohesive.',
  },
  {
    q: 'Will my website work smoothly on both mobile phones and computers?',
    a: 'Yes—100%. Most visitors in India browse on their phones, so every button, menu, font size, and interactive component is tested to feel fast and natural on Android phones, iPhones, tablets, and desktop monitors.',
  },
  {
    q: 'How do payments work? Are there any hidden monthly charges?',
    a: 'Zero hidden charges. Standard projects are split into simple milestones—typically 50% to begin and 50% once your site is ready to go live (via UPI or bank transfer). Every package includes 1 full year of technical support, with optional renewal at ₹3,000/year after Year 1.',
  },
  {
    q: 'What happens after launch if I want to update a phone number, price, or photo?',
    a: 'Every build includes 1 year of friendly post-launch support. You can message us directly on WhatsApp for quick assistance, or choose a CMS option so you can edit pages yourself anytime.',
  },
  {
    q: 'Do I own my website and source code completely?',
    a: 'Yes. Upon completion, you receive 100% ownership of your website code, design assets, and domain connection—you are never locked into a proprietary platform.',
  },
];

export const WorkshopFAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 sm:py-22 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full warm-glass-pill text-xs font-mono uppercase tracking-wider text-[#A64B2A] font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Common Questions</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B231D] tracking-tight mb-3">
            Plain answers before{' '}
            <span className="italic text-[#A64B2A] font-semibold">you decide.</span>
          </h2>
          <p className="font-editorial text-sm sm:text-base text-[#5E5146]">
            Everything clients usually ask us on our first phone or WhatsApp chat.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="warm-glass-card rounded-2xl overflow-hidden border border-[#D8CCB8]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-7 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[56px]"
                >
                  <span className="font-serif font-bold text-base sm:text-lg text-[#2B231D]">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="w-7 h-7 rounded-full bg-[#F6F1E7] border border-[#D8CCB8] flex items-center justify-center shrink-0 text-[#A64B2A]"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-7 pb-5 pt-1 border-t border-dashed border-[#E3D7C3] text-sm sm:text-[15px] text-[#5E5146] leading-relaxed">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
