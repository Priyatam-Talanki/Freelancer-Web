import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check, ArrowUpRight, BookMarked, ShieldCheck } from 'lucide-react';
import { ParallaxLayer } from '../journal/MultiLayerParallaxBackdrop';

export interface PricingSectionProps {
  onSelectPlan: (planName: string, price: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  const [activeTab, setActiveTab] = useState<'packages' | 'custom' | 'addons'>('packages');
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const deepNumY = useTransform(smooth, [0, 1], [-80, 85]);

  const packages = [
    {
      id: 'launch',
      name: 'Launch',
      price: '₹5,000',
      tagline: 'Ideal for personal websites, portfolios, tutors, and small starter sites.',
      recommended: false,
      parallaxOffset: -18,
      ctaText: 'Choose Launch Plan',
      features: [
        '1–3 clean, mobile-friendly pages',
        'Warm, easy-to-read design',
        'Direct WhatsApp inquiry form',
        'Basic Google search setup (SEO)',
        'Social sharing preview tags',
        'Live launch on fast hosting',
        '1 Year technical support included',
        'Renewal at ₹3,000/year after Year 1',
      ],
    },
    {
      id: 'business',
      name: 'Business',
      price: '₹8,000',
      tagline: 'A complete, trustworthy website for growing businesses and service firms.',
      recommended: true,
      parallaxOffset: 34, // Rises closer in the foreground plane!
      ctaText: 'Choose Business Plan',
      features: [
        '5–7 custom responsive pages',
        'Tailored brand colors & typography',
        'Multiple contact & lead capture forms',
        'Standard technical SEO setup',
        'Direct WhatsApp business integration',
        'Google Analytics visitor tracking',
        'Speed & mobile usability tuning',
        'Live launch on fast hosting',
        '1 Year technical support included',
        'Renewal at ₹3,000/year after Year 1',
      ],
    },
    {
      id: 'professional',
      name: 'Professional',
      price: '₹15,000',
      tagline: 'For established brands needing richer pages, content editing, and scale.',
      recommended: false,
      parallaxOffset: -18,
      ctaText: 'Choose Professional Plan',
      features: [
        '8–12 custom pages',
        'Editorial layouts & custom interactive books/sections',
        'Easy content management (CMS) setup',
        'Multi-step inquiry & lead forms',
        'Advanced SEO & structured business schema',
        'Full visitor & conversion analytics',
        'Priority speed optimization',
        '1 Year technical support included',
        'Renewal at ₹3,000/year after Year 1',
      ],
    },
  ];

  const customProjects = [
    {
      id: 'ecommerce',
      title: 'Online Store / E-Commerce',
      price: 'Starting from ₹30,000',
      badge: 'Merchant Storefront',
      parallaxOffset: 24,
      description:
        'A complete online shop with product catalogs, shopping cart, merchant order dashboard, and UPI / bank payment workflows.',
    },
    {
      id: 'paas',
      title: 'PaaS — Product as a Service',
      price: 'Starting from ₹50,000',
      badge: 'Product Platform',
      parallaxOffset: -16,
      description:
        'Subscription-based digital product platforms, client portals, automated onboarding, usage tracking, and recurring billing workflows.',
    },
    {
      id: 'custom-webapp',
      title: 'Custom Web Application',
      price: 'Starting from ₹60,000',
      badge: 'Tailored Software',
      parallaxOffset: 20,
      description:
        'Custom React/TypeScript web applications, client or student portals, booking systems, live dashboards, and secure role-based workflows.',
    },
    {
      id: 'saas',
      title: 'SaaS — Software as a Service',
      price: 'Starting from ₹80,000',
      badge: 'Cloud Software',
      parallaxOffset: -20,
      description:
        'Full multi-tenant SaaS platforms with role-based admin & user dashboards, subscriptions, analytics, API integrations, and scalable cloud architecture.',
    },
  ];

  const addons = [
    { name: 'Additional Webpage', price: '₹500 – ₹1,000 / page' },
    { name: 'Website Redesign', price: '₹4,000 onwards' },
    { name: 'Blog / CMS Integration', price: '₹3,000' },
    { name: 'WhatsApp Chat Integration', price: '₹500' },
    { name: 'Payment Gateway Integration', price: '₹1,500 – ₹4,000' },
    { name: 'SEO Setup & Google Indexing', price: '₹1,500' },
    { name: 'Extra Language (Multilingual)', price: '₹2,000' },
    { name: 'Speed & Mobile Optimization', price: '₹1,500 – ₹2,000' },
    { name: 'Monthly Website Maintenance', price: '₹1,500 / month' },
  ];

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="py-20 sm:py-26 bg-[#EDE5D5]/45 border-y border-[#D8CCB8] relative overflow-hidden"
    >
      {/* Deep Parallax Roman Numeral Watermark */}
      <motion.div
        aria-hidden="true"
        style={{ y: deepNumY, willChange: 'transform' }}
        className="pointer-events-none select-none absolute top-10 right-4 sm:right-14 font-serif italic font-bold text-[150px] sm:text-[240px] text-[#C28B37]/[0.07] leading-none"
      >
        IV
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Mid-Plane Header */}
        <ParallaxLayer offset={16} className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
            Chapter IV • Workshop Rate Ledger
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-3">
            Honest pricing.{' '}
            <span className="italic text-[#A64B2A] font-semibold">No hidden fees.</span>
          </h2>
          <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
            Clear, fixed packages in Indian Rupees (₹). Every website includes 1 full year of friendly post-launch support.
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 mt-8 p-1.5 rounded-full warm-glass-card">
            {[
              { id: 'packages' as const, label: 'Standard Packages' },
              { id: 'custom' as const, label: 'Stores, PaaS & SaaS' },
              { id: 'addons' as const, label: 'Add-On Services' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    isActive ? 'text-[#FBF8F1]' : 'text-[#5E5146] hover:text-[#2B231D]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pricing-tab-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.6 }}
                      className="absolute inset-0 rounded-full bg-[#A64B2A] shadow-sm -z-10"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </ParallaxLayer>

        <AnimatePresence mode="wait">
          {/* ── STANDARD PACKAGES (Multi-Depth Center Elevation) ── */}
          {activeTab === 'packages' && (
            <motion.div
              key="tab-packages"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch"
            >
            {packages.map((pkg) => (
              <ParallaxLayer key={pkg.id} offset={pkg.parallaxOffset} className="flex">
                <div
                  className={`w-full relative rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                    pkg.recommended
                      ? 'bg-[#FBF8F1]/95 backdrop-blur-md border-2 border-[#A64B2A] shadow-book'
                      : 'index-card'
                  }`}
                >
                  {pkg.recommended && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#2F5233] text-[#FBF8F1] text-xs font-mono font-bold uppercase tracking-wider shadow-sm">
                      <BookMarked className="w-3.5 h-3.5" />
                      <span>Most Popular</span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-dashed border-[#D8CCB8]">
                      <span className="font-mono text-xs uppercase tracking-widest text-[#8A7B6D] font-bold">
                        {pkg.name} Package
                      </span>
                      <span className="font-mono text-[11px] text-[#2F5233] font-bold">
                        Fixed Price
                      </span>
                    </div>

                    <div className="mb-3 flex items-baseline gap-2">
                      <span className="font-serif text-4xl sm:text-5xl font-bold text-[#2B231D]">
                        {pkg.price}
                      </span>
                      <span className="font-mono text-xs text-[#8A7B6D]">one-time</span>
                    </div>

                    <p className="font-editorial text-sm text-[#5E5146] mb-6 min-h-[44px] leading-relaxed">
                      {pkg.tagline}
                    </p>

                    <ul className="pt-5 border-t border-[#E3D7C3] space-y-3 mb-8">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-[#2B231D]">
                          <span className="mt-1 w-4 h-4 rounded-full bg-[#E5EFE6] border border-[#2F5233]/25 flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 text-[#2F5233] stroke-[3]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(pkg.name, pkg.price)}
                    className={`w-full py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      pkg.recommended ? 'btn-workshop-primary' : 'btn-workshop-secondary'
                    }`}
                  >
                    <span>{pkg.ctaText}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </ParallaxLayer>
            ))}
          </motion.div>
        )}

        {/* ── CUSTOM PLATFORMS ── */}
        {activeTab === 'custom' && (
          <motion.div
            key="tab-custom"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto"
          >
            {customProjects.map((item) => (
              <ParallaxLayer key={item.id} offset={item.parallaxOffset} className="flex">
                <div className="w-full index-card rounded-2xl p-8 flex flex-col justify-between">
                  <div>
                    <span className="workshop-stamp inline-block px-3 py-1 rounded text-[11px] font-bold mb-4">
                      {item.badge}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#2B231D] mb-2">
                      {item.title}
                    </h3>
                    <div className="font-serif text-2xl font-bold text-[#A64B2A] mb-4">
                      {item.price}
                    </div>
                    <p className="text-sm sm:text-[15px] text-[#5E5146] leading-relaxed mb-8">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(item.title, item.price)}
                    className="btn-workshop-primary w-full py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Discuss This Build</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </ParallaxLayer>
            ))}
          </motion.div>
        )}

        {/* ── ADD-ONS LEDGER ── */}
        {activeTab === 'addons' && (
          <motion.div
            key="tab-addons"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
          >
            <ParallaxLayer offset={22} className="max-w-3xl mx-auto">
            <div className="journal-sheet rounded-2xl p-6 sm:p-10">
              <div className="flex items-center justify-between pb-4 mb-6 border-b-2 border-[#D8CCB8]">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B231D]">
                  Workshop Add-On Rate Card
                </h3>
                <span className="font-mono text-xs text-[#8A7B6D] uppercase">INR (₹)</span>
              </div>

              <div className="divide-y divide-dashed divide-[#D8CCB8]">
                {addons.map((add) => (
                  <div
                    key={add.name}
                    className="py-3.5 flex items-center justify-between gap-4 text-sm sm:text-base"
                  >
                    <span className="font-medium text-[#2B231D]">{add.name}</span>
                    <span className="font-mono font-bold text-[#A64B2A] shrink-0">{add.price}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#D8CCB8] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[#5E5146]">
                  <ShieldCheck className="w-4 h-4 text-[#2F5233] shrink-0" />
                  <span>Need a mix of add-ons? We will bundle them fairly.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPlan('Custom Add-On Bundle', 'Custom Quote')}
                  className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Ask for a Bundle Quote
                </button>
              </div>
            </div>
            </ParallaxLayer>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
};
