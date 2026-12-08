import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Check,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  RotateCcw,
  MessageCircle,
} from 'lucide-react';

interface BaseOption {
  id: string;
  name: string;
  price: number;
  days: string;
  summary: string;
  isStartingFrom?: boolean;
}

interface AddonOption {
  id: string;
  name: string;
  price: number;
}

const WHATSAPP_NUMBER = '918977442978';

const BASE_OPTIONS: BaseOption[] = [
  {
    id: 'launch',
    name: 'Launch Site (1–3 Pages)',
    price: 5000,
    days: '4–6 days',
    summary: 'Personal portfolio, tutor, or starter business calling card.',
  },
  {
    id: 'business',
    name: 'Business Site (5–7 Pages)',
    price: 8000,
    days: '7–10 days',
    summary: 'Complete company presence with custom layout & lead capture.',
  },
  {
    id: 'professional',
    name: 'Professional Site (8–12 Pages)',
    price: 15000,
    days: '10–14 days',
    summary: 'Expanded brand site with CMS editing & rich interactive sections.',
  },
  {
    id: 'ecommerce',
    name: 'Online Store / E-Commerce',
    price: 30000,
    days: '2–4 weeks',
    summary: 'Product catalog, shopping cart, order dashboard & UPI checkout.',
    isStartingFrom: true,
  },
  {
    id: 'paas',
    name: 'PaaS — Product as a Service',
    price: 50000,
    days: '3–6 weeks',
    summary: 'Subscription digital product platform, client portal & recurring workflows.',
    isStartingFrom: true,
  },
  {
    id: 'webapp',
    name: 'Custom Web Application',
    price: 60000,
    days: '4–8 weeks',
    summary: 'Tailored portals, bookings, user logins & custom business workflows.',
    isStartingFrom: true,
  },
  {
    id: 'saas',
    name: 'SaaS — Software as a Service',
    price: 80000,
    days: '6–10 weeks',
    summary: 'Multi-tenant cloud software with admin/client dashboards, roles & analytics.',
    isStartingFrom: true,
  },
];

const ADDON_OPTIONS: AddonOption[] = [
  { id: 'extra-pages', name: '2 Extra Pages', price: 1500 },
  { id: 'cms', name: 'Easy Blog / CMS Editor', price: 3000 },
  { id: 'whatsapp', name: 'WhatsApp Quick-Chat Button', price: 500 },
  { id: 'payment', name: 'UPI / Payment Setup', price: 2500 },
  { id: 'seo', name: 'Google Local SEO Setup', price: 1500 },
  { id: 'multilingual', name: 'Second Language (e.g. Hindi/Telugu)', price: 2000 },
];

export interface InteractiveEstimatorProps {
  onSendEstimate?: (summaryString: string) => void;
}

export const InteractiveEstimator: React.FC<InteractiveEstimatorProps> = () => {
  const [selectedBaseId, setSelectedBaseId] = useState<string>('business');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [projectDescription, setProjectDescription] = useState<string>('');

  const activeBase = BASE_OPTIONS.find((b) => b.id === selectedBaseId) || BASE_OPTIONS[1];

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeAddonItems = ADDON_OPTIONS.filter((a) => selectedAddons.includes(a.id));
  const addonsTotal = activeAddonItems.reduce((sum, a) => sum + a.price, 0);
  const grandTotal = activeBase.price + addonsTotal;

  const handleReset = () => {
    setSelectedBaseId('business');
    setSelectedAddons([]);
    setProjectDescription('');
  };

  const handleAskForQuoteWhatsApp = () => {
    const addonsLine =
      activeAddonItems.length > 0
        ? activeAddonItems.map((a) => `• ${a.name} (+₹${a.price.toLocaleString('en-IN')})`).join('\n')
        : '• None';

    const messageLines = [
      `*QUOTE REQUEST — Orion*`,
      ``,
      `*Selected Application / Plan:*`,
      `• ${activeBase.name} (${activeBase.isStartingFrom ? 'Starting from ' : ''}₹${activeBase.price.toLocaleString('en-IN')})`,
      `• Estimated Timeline: ${activeBase.days}`,
      ``,
      `*Selected Add-Ons:*`,
      addonsLine,
      ``,
      `*Estimated Budget:* ${activeBase.isStartingFrom ? 'Starting from ' : ''}₹${grandTotal.toLocaleString('en-IN')}`,
      ``,
      `*Project Description:*`,
      projectDescription.trim() || '(I would like to discuss my project requirements in detail.)',
    ].join('\n');

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageLines)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="py-16 sm:py-22 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full warm-glass-pill text-xs font-mono uppercase tracking-wider text-[#A64B2A] font-bold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive Workshop Estimator</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-3">
            Plan your budget{' '}
            <span className="italic text-[#A64B2A] font-semibold">in 30 seconds.</span>
          </h2>
          <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
            Pick your website, PaaS, SaaS, or custom application below, describe your idea, and ask for an instant quote on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* ── LEFT: Tappable Options + Project Description ── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Application / Website Type */}
            <div className="warm-glass-card rounded-2xl p-5 sm:p-7">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold">
                  1. Choose Your Application / Website Type
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#8A7B6D] hover:text-[#2B231D] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BASE_OPTIONS.map((opt) => {
                  const active = opt.id === selectedBaseId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedBaseId(opt.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer min-h-[88px] flex flex-col justify-between ${
                        active
                          ? 'bg-[#F4E5DC]/85 border-[#A64B2A] shadow-sm'
                          : 'bg-[#FBF8F1]/85 border-[#D8CCB8] hover:border-[#BFA98E]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="font-serif font-bold text-sm sm:text-base text-[#2B231D]">
                          {opt.name}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#A64B2A] shrink-0">
                          {opt.isStartingFrom ? 'From ' : ''}₹{opt.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs text-[#5E5146] leading-snug">{opt.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Optional Add-Ons */}
            <div className="warm-glass-card rounded-2xl p-5 sm:p-7">
              <span className="font-mono text-xs uppercase tracking-widest text-[#2F5233] font-bold block mb-4">
                2. Add Optional Extras (Tap Any)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADDON_OPTIONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer min-h-[48px] ${
                        checked
                          ? 'bg-[#E5EFE6]/90 border-[#2F5233] text-[#2B231D]'
                          : 'bg-[#FBF8F1]/85 border-[#D8CCB8] text-[#5E5146] hover:text-[#2B231D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            checked
                              ? 'bg-[#2F5233] border-[#2F5233] text-[#FBF8F1]'
                              : 'bg-[#FBF8F1] border-[#CBBFA9]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="text-xs sm:text-sm font-medium truncate">
                          {addon.name}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#2F5233] shrink-0">
                        +₹{addon.price.toLocaleString('en-IN')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Describe Your Project */}
            <div className="warm-glass-card rounded-2xl p-5 sm:p-7 space-y-3">
              <label
                htmlFor="estimator-project-description"
                className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block"
              >
                3. Describe Your Project
              </label>
              <textarea
                id="estimator-project-description"
                rows={4}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Tell us about your business, key features you need, reference websites, or target launch date..."
                className="w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] focus:ring-2 focus:ring-[#A64B2A]/15 rounded-xl px-4 py-3 text-sm text-[#2B231D] placeholder:text-[#8A7B6D] outline-none transition-all resize-y"
              />
              <p className="text-xs text-[#8A7B6D] font-editorial">
                Your selected plan, add-ons, and description will be pre-filled directly in WhatsApp when you click Ask for a Quote.
              </p>
            </div>
          </div>

          {/* ── RIGHT: Live Workshop Estimate Slip ── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="journal-sheet rounded-2xl overflow-hidden shadow-book border-2 border-[#CBBFA9]">
              <div className="bg-[#EDE5D5] border-b border-[#D8CCB8] px-6 py-4 flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-widest text-[#5E5146] font-bold">
                  Workshop Estimate Slip
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[#2F5233] font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  {activeBase.days}
                </span>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                {/* Itemized Lines */}
                <div className="space-y-2.5 text-sm border-b border-dashed border-[#D8CCB8] pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#2B231D]">{activeBase.name}</span>
                    <span className="font-mono font-bold text-[#2B231D] shrink-0">
                      {activeBase.isStartingFrom ? 'From ' : ''}₹{activeBase.price.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <AnimatePresence initial={false}>
                    {activeAddonItems.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5E5146] py-0.5">
                          <span>+ {item.name}</span>
                          <span className="font-mono text-[#2F5233] font-bold">
                            ₹{item.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <div className="flex items-center justify-between gap-2 text-xs text-[#2F5233] pt-1">
                    <span>+ 1 Full Year Post-Launch Support</span>
                    <span className="font-mono font-bold">INCLUDED</span>
                  </div>
                </div>

                {/* Animated Total */}
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#8A7B6D]">
                    {activeBase.isStartingFrom ? 'Starting Estimate' : 'Estimated Total'}
                  </span>
                  <motion.span
                    key={grandTotal}
                    initial={{ scale: 0.94, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="font-serif text-3xl sm:text-4xl font-bold text-[#A64B2A]"
                  >
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </motion.span>
                </div>

                <p className="font-editorial italic text-xs text-[#8A7B6D] leading-relaxed">
                  Split into comfortable milestones (50% to begin, 50% on launch day) or optional monthly EMI. Zero hidden agency fees.
                </p>

                <button
                  type="button"
                  onClick={handleAskForQuoteWhatsApp}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask for a Quote on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#5E5146]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2F5233]" />
                  <span>Opens WhatsApp with your project details pre-filled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
