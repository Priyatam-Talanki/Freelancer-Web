import React from 'react';
import { ArrowRight, Feather } from 'lucide-react';
import { CategoryIslands } from '../components/home/CategoryIslands';
import { useNavigate } from 'react-router-dom';

export interface ServicesPageProps {
  onOpenInquiry: (plan?: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onOpenInquiry }) => {
  const navigate = useNavigate();

  return (
    <div className="pb-12">
      {/* Warm Chapter Banner */}
      <section className="py-14 sm:py-20 border-b border-[#D8CCB8] bg-[#EDE5D5]/45 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md workshop-stamp text-xs font-bold mb-5">
            <Feather className="w-3.5 h-3.5" />
            <span>Workshop Catalog • Services</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B231D] tracking-tight mb-4">
            Practical websites,{' '}
            <span className="italic text-[#A64B2A] font-semibold">crafted by hand.</span>
          </h1>
          <p className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed mb-8">
            From simple business introductions to online stores and custom web tools—everything is designed to be welcoming, clear, and easy for every visitor to use.
          </p>
          <button
            type="button"
            onClick={() => onOpenInquiry()}
            className="btn-workshop-primary px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Ask About Your Website</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <CategoryIslands onSelectIsland={() => navigate('/portfolio')} />
    </div>
  );
};
