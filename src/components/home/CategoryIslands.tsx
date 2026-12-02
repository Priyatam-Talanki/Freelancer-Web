import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Globe, Layout, ShoppingBag, Wrench, Sparkles } from 'lucide-react';
import { ParallaxLayer } from '../journal/MultiLayerParallaxBackdrop';

export interface CategoryIslandsProps {
  onSelectIsland: (islandName: string) => void;
}

export const CategoryIslands: React.FC<CategoryIslandsProps> = ({ onSelectIsland }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const deepNumY = useTransform(smooth, [0, 1], [-80, 90]);
  const midHeadingY = useTransform(smooth, [0, 1], [22, -22]);

  const indexCards = [
    {
      id: 'business-websites',
      cardNo: 'CARD NO. 01',
      title: 'Business & Personal Websites',
      subtitle: 'Clear, fast & mobile-friendly',
      description:
        'Clean websites built for everyday visitors—easy to read on any phone or computer, quick to load, and ready to bring in direct WhatsApp inquiries.',
      badge: 'Core Craft',
      tags: ['Responsive Pages', 'Fast Loading', 'SEO Ready', 'WhatsApp Form'],
      icon: <Globe className="w-5 h-5 text-[#A64B2A]" />,
      span: 'lg:col-span-6',
      parallaxOffset: 34,
    },
    {
      id: 'ui-ux-redesign',
      cardNo: 'CARD NO. 02',
      title: 'Warm Redesigns & Friendly UI',
      subtitle: 'Comfortable for every age group',
      description:
        'Already have a site that feels cluttered, dark, or hard to use? We redesign it with calm typography, clear buttons, and a timeless look.',
      badge: 'Design Craft',
      tags: ['Readable Type', 'Accessible Layout', 'Brand Refresh', 'Clean Menus'],
      icon: <Layout className="w-5 h-5 text-[#2F5233]" />,
      span: 'lg:col-span-6',
      parallaxOffset: -24,
    },
    {
      id: 'ecommerce',
      cardNo: 'CARD NO. 03',
      title: 'Online Stores & Catalogs',
      subtitle: 'Simple browsing & UPI checkout',
      description:
        'Sell your products online with an inviting storefront, clear product pages, shopping cart, merchant dashboard, and Indian payment gateways.',
      badge: 'E-Commerce',
      tags: ['Product Catalog', 'UPI & Cards', 'Order Tracking', 'Mobile Checkout'],
      icon: <ShoppingBag className="w-5 h-5 text-[#A64B2A]" />,
      span: 'lg:col-span-4',
      parallaxOffset: 38,
    },
    {
      id: 'custom-apps',
      cardNo: 'CARD NO. 04',
      title: 'Custom Web Applications',
      subtitle: 'Portals, booking & dashboards',
      description:
        'Tailored software built with React and Next.js for bookings, client portals, school or clinic management, and custom business workflows.',
      badge: 'Full-Stack',
      tags: ['React & Next.js', 'User Logins', 'Databases', 'Custom Tools'],
      icon: <Wrench className="w-5 h-5 text-[#2F5233]" />,
      span: 'lg:col-span-4',
      parallaxOffset: 16,
    },
    {
      id: 'care-support',
      cardNo: 'CARD NO. 05',
      title: 'Ongoing Care & Speed Tuning',
      subtitle: '1-year support with every build',
      description:
        'We stay by your side after launch—handling updates, backups, speed improvements, and small text or photo edits whenever you need a hand.',
      badge: 'Care Plan',
      tags: ['1-Yr Included', 'Speed Boost', 'Updates', 'Direct Support'],
      icon: <Sparkles className="w-5 h-5 text-[#C28B37]" />,
      span: 'lg:col-span-4',
      parallaxOffset: -26,
    },
  ];

  return (
    <section ref={sectionRef} id="services" className="py-20 sm:py-26 relative overflow-hidden">
      {/* Deep Parallax Chapter Numeral Watermark */}
      <motion.div
        aria-hidden="true"
        style={{ y: deepNumY, willChange: 'transform' }}
        className="pointer-events-none select-none absolute top-6 right-4 sm:right-12 font-serif italic font-bold text-[150px] sm:text-[240px] text-[#A64B2A]/[0.05] leading-none"
      >
        II
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Mid-Plane Section Heading */}
        <motion.div style={{ y: midHeadingY }} className="max-w-2xl mb-12 sm:mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
            Chapter II • Workshop Services
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-3">
            Crafted with care.{' '}
            <span className="italic text-[#A64B2A] font-semibold">Easy for everyone.</span>
          </h2>
          <p className="font-editorial text-base text-[#5E5146] leading-relaxed">
            Whether you need a simple 3-page introduction for your business or a full online store, each project is filed, planned, and built by hand.
          </p>
        </motion.div>

        {/* Staggered Multi-Depth Index Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7">
          {indexCards.map((card) => (
            <ParallaxLayer
              key={card.id}
              offset={card.parallaxOffset}
              className={`${card.span} flex`}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelectIsland(card.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectIsland(card.id);
                  }
                }}
                className="w-full index-card rounded-2xl overflow-hidden cursor-pointer flex flex-col justify-between group focus:outline-none focus:ring-2 focus:ring-[#A64B2A]"
              >
                <div>
                  <div className="px-6 py-3 bg-[#F6F1E7]/85 border-b-2 border-[#A64B2A]/25 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold tracking-widest text-[#8A7B6D]">
                      {card.cardNo}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#FBF8F1] border border-[#D8CCB8] text-[#5E5146]">
                      {card.badge}
                    </span>
                  </div>

                  <div className="p-6 sm:p-7">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] flex items-center justify-center shrink-0">
                        {card.icon}
                      </div>
                      <div>
                        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B231D] group-hover:text-[#A64B2A] transition-colors">
                          {card.title}
                        </h3>
                        <p className="font-mono text-xs text-[#8A7B6D]">{card.subtitle}</p>
                      </div>
                    </div>

                    <p className="text-sm sm:text-[15px] text-[#5E5146] leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-7 py-4 bg-[#FAF6ED]/90 border-t border-dashed border-[#D8CCB8] flex flex-wrap items-center gap-2">
                  {card.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-[#EDE5D5] text-[#5E5146]"
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#A64B2A] group-hover:translate-x-0.5 transition-transform">
                    <span>See examples</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </ParallaxLayer>
          ))}
        </div>
      </div>
    </section>
  );
};
