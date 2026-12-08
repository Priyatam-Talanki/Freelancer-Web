import React, { useState, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Feather, MessageCircle, Copy, Check, ArrowUpRight, Stamp, Clock } from 'lucide-react';
import { ParallaxLayer } from '../journal/MultiLayerParallaxBackdrop';
import { useAuth } from '../../context/AuthContext';

export interface ContactSectionProps {
  onOpenInquiryModal: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenInquiryModal }) => {
  const { user } = useAuth();
  const [copiedPhone, setCopiedPhone] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const stampFloatY = useTransform(smooth, [0, 1], [28, -28]);
  const stampRotate = useTransform(smooth, [0, 1], [-4, 5]);

  const businessPhone = '+91 89774 42978';
  const whatsappNumber = '918977442978';

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(businessPhone).then(() => {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    });
  };

  const handleWhatsApp = () => {
    if (!user) {
      onOpenInquiryModal();
      return;
    }
    const text = encodeURIComponent(
      `Hi Orion, I'm ${user.name}. I'd like to discuss a new website project.`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <section ref={sectionRef} id="contact" className="py-20 sm:py-26 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ParallaxLayer offset={24}>
          {/* Vintage Postcard Outer Border */}
          <div className="postcard-border p-1.5 sm:p-2 rounded-3xl shadow-book">
            <div className="bg-[#FBF8F1]/95 backdrop-blur-md rounded-[20px] p-6 sm:p-12 border border-[#D8CCB8]">
              {/* Postcard Header & Floating Postage Stamp */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 mb-8 border-b border-dashed border-[#D8CCB8]">
                <div className="max-w-xl">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
                    Chapter V • Workshop Postcard
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-3">
                    Ready to talk about{' '}
                    <span className="italic text-[#A64B2A] font-semibold">your website?</span>
                  </h2>
                  <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
                    Message us directly on WhatsApp—no sales scripts, no pressure, just a friendly conversation with the builder.
                  </p>
                </div>

                <motion.div
                  style={{ y: stampFloatY, rotate: stampRotate, willChange: 'transform' }}
                  className="hidden sm:flex flex-col items-center justify-center w-24 h-28 rounded-lg bg-[#F6F1E7] border-2 border-dashed border-[#A64B2A]/50 p-2 text-center shrink-0 shadow-sm"
                >
                  <Stamp className="w-7 h-7 text-[#A64B2A] mb-1" />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#A64B2A]">
                    STUDIO POST
                  </span>
                  <span className="font-mono text-[9px] text-[#8A7B6D] mt-0.5">INDIA • 2026</span>
                </motion.div>
              </div>

              {/* Two Clean WhatsApp Inquiry Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                {/* Option 1: Instant WhatsApp Chat */}
                <div className="bg-[#F6F1E7] border border-[#D8CCB8] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#E5EFE6] border border-[#2F5233]/25 flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-[#2F5233]" />
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FBF8F1] border border-[#D8CCB8] text-xs font-mono text-[#5E5146] hover:text-[#2B231D] cursor-pointer"
                      >
                        {copiedPhone ? (
                          <Check className="w-3.5 h-3.5 text-[#2F5233]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedPhone ? 'Copied' : 'Copy Number'}</span>
                      </button>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-[#2B231D] mb-1">
                      Quick WhatsApp Chat
                    </h3>
                    <p className="font-mono text-sm text-[#5E5146] mb-2">{businessPhone}</p>
                    <p className="text-xs text-[#5E5146] leading-relaxed mb-5">
                      Say hello directly on WhatsApp to ask a quick question or share an idea.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="w-full py-3 rounded-xl bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Open WhatsApp Chat</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Option 2: Guided WhatsApp Brief Builder */}
                <div className="bg-[#F6F1E7] border border-[#D8CCB8] rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F4E5DC] border border-[#A64B2A]/25 flex items-center justify-center">
                        <Feather className="w-5 h-5 text-[#A64B2A]" />
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FBF8F1] border border-[#D8CCB8] text-xs font-mono text-[#5E5146]">
                        <Clock className="w-3 h-3 text-[#A64B2A]" />
                        <span>1-Min Brief</span>
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-[#2B231D] mb-1">
                      Guided WhatsApp Project Brief
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5E5146] leading-relaxed mb-5 mt-2">
                      Pick your package, budget, and requirements in our short form—we format it neatly and open it straight in WhatsApp.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenInquiryModal}
                    className="btn-workshop-primary w-full py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Prepare WhatsApp Brief</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-dashed border-[#D8CCB8] text-center text-xs font-mono text-[#8A7B6D]">
                Available Mon – Sat • 10:00 AM – 8:00 PM IST • Direct response on WhatsApp
              </div>
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
};
