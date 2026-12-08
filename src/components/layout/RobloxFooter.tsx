import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MessageCircle, Clock } from 'lucide-react';

export interface FooterProps {
  onNavigate: (tab: string) => void;
  onReplayIntro?: () => void;
  onWhatsAppEnquiry: () => void;
}

export const RobloxFooter: React.FC<FooterProps> = ({
  onNavigate,
  onReplayIntro,
  onWhatsAppEnquiry,
}) => {
  return (
    <footer className="border-t-2 border-[#D8CCB8] bg-[#EDE5D5] text-[#2B231D] pt-16 pb-10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-dashed border-[#CBBFA9]">
          {/* Studio Colophon */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center border border-[#863A1F]">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-serif font-bold text-xl text-[#2B231D]">
                Orion
              </span>
            </div>
            <p className="font-editorial text-sm text-[#5E5146] max-w-sm leading-relaxed">
              An independent web workshop crafting clear, welcoming websites, online stores, and everyday web applications—built with honest INR pricing and personal support.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#FBF8F1] border border-[#D8CCB8] text-xs font-mono text-[#5E5146]">
                <Clock className="w-3.5 h-3.5 text-[#A64B2A]" />
                <span>Mon – Sat • 10:00 AM – 8:00 PM IST</span>
              </div>
              {onReplayIntro && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FBF8F1] border border-[#D8CCB8] hover:border-[#A64B2A] text-xs font-mono text-[#A64B2A] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Replay Welcome</span>
                </button>
              )}
            </div>
          </div>

          {/* Table of Contents Links */}
          <div className="md:col-span-3 space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#8A7B6D] block">
              Workshop Index
            </span>
            <ul className="space-y-2.5 text-sm text-[#5E5146]">
              {[
                { key: 'home', path: '/', label: 'Home' },
                { key: 'services', path: '/services', label: 'Services & Craft' },
                { key: 'portfolio', path: '/portfolio', label: 'Work Book' },
                { key: 'process', path: '/process', label: 'How We Work' },
                { key: 'pricing', path: '/pricing', label: 'Pricing Ledger' },
                { key: 'about', path: '/about', label: 'About Orion' },
                { key: 'contact', path: '/contact', label: 'WhatsApp Contact' },
                { key: 'login', path: '/login', label: 'Sign In / Register' },
              ].map((link) => (
                <li key={link.key}>
                  <Link
                    to={link.path}
                    onClick={() => onNavigate(link.key)}
                    className="hover:text-[#A64B2A] hover:underline underline-offset-4 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct WhatsApp Channel */}
          <div className="md:col-span-4 space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#8A7B6D] block">
              WhatsApp Enquiry Desk
            </span>
            <div className="space-y-3 text-sm text-[#5E5146]">
              <button
                type="button"
                onClick={onWhatsAppEnquiry}
                className="w-full text-left flex items-center gap-3 p-4 rounded-xl bg-[#FBF8F1] border border-[#D8CCB8] hover:border-[#2F5233] transition-colors cursor-pointer"
              >
                <div className="w-9 h-9 rounded-lg bg-[#E5EFE6] border border-[#2F5233]/25 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-[#2F5233]" />
                </div>
                <div>
                  <span className="font-serif font-bold text-sm text-[#2B231D] block">
                    Chat on WhatsApp
                  </span>
                  <span className="font-mono text-xs text-[#5E5146]">+91 89774 42978</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#8A7B6D]">
          <p>© {new Date().getFullYear()} Orion. Handcrafted in India.</p>
          <p>Simple to read • Fast on every phone • 1-Year Support Included</p>
        </div>
      </div>
    </footer>
  );
};
