import React from 'react';
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface TemplateExperienceBarProps {
  activeSlug: 'gallery' | 'erp' | 'inventory' | 'portfolio';
  title: string;
  dark?: boolean;
  onRequestTemplate: (templateName: string) => void;
}

const TEMPLATE_LINKS: { slug: TemplateExperienceBarProps['activeSlug']; label: string }[] = [
  { slug: 'gallery', label: 'Gallery' },
  { slug: 'erp', label: 'College ERP' },
  { slug: 'inventory', label: 'Inventory' },
  { slug: 'portfolio', label: 'Portfolio' },
];

export const TemplateExperienceBar: React.FC<TemplateExperienceBarProps> = ({
  activeSlug,
  title,
  dark = false,
  onRequestTemplate,
}) => {
  const navigate = useNavigate();

  return (
    <div
      className={`sticky top-[4.25rem] sm:top-[4.5rem] z-40 border-b backdrop-blur-md transition-colors ${
        dark
          ? 'bg-[#090D16]/85 border-white/10 text-white'
          : 'bg-[#FBF8F1]/90 border-[#D8CCB8] text-[#2B231D]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/templates')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              dark
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-[#EDE5D5] hover:bg-[#E2D6BF] text-[#2B231D]'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Templates</span>
          </button>

          <span
            className={`hidden md:inline-block text-xs font-medium truncate ${
              dark ? 'text-white/75' : 'text-[#5E5146]'
            }`}
          >
            {title}
          </span>
        </div>

        {/* Quick Template Switcher */}
        <div className="hidden lg:flex items-center gap-1">
          {TEMPLATE_LINKS.map((item) => {
            const active = item.slug === activeSlug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => navigate(`/templates/${item.slug}`)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#A64B2A] text-[#FBF8F1] font-semibold'
                    : dark
                      ? 'text-white/70 hover:text-white hover:bg-white/10'
                      : 'text-[#5E5146] hover:text-[#2B231D] hover:bg-[#EDE5D5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onRequestTemplate(`${title} Template`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#A64B2A] hover:bg-[#8E3E21] text-[#FBF8F1] text-xs font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Get This Template</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
