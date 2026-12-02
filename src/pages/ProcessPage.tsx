import React from 'react';
import { Compass } from 'lucide-react';
import { HowWorldWorks } from '../components/home/HowWorldWorks';

export interface ProcessPageProps {
  onRequestQuote: () => void;
}

export const ProcessPage: React.FC<ProcessPageProps> = ({ onRequestQuote }) => {
  return (
    <div className="pb-12">
      <section className="py-14 sm:py-20 border-b border-[#D8CCB8] bg-[#EDE5D5]/45 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md workshop-stamp text-xs font-bold mb-5">
            <Compass className="w-3.5 h-3.5" />
            <span>Step-by-Step Workshop Guide</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B231D] tracking-tight mb-4">
            A calm, clear path{' '}
            <span className="italic text-[#A64B2A] font-semibold">to your new site.</span>
          </h1>
          <p className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed">
            See how we take your idea from a friendly WhatsApp chat to a finished website you are proud to share.
          </p>
        </div>
      </section>

      <HowWorldWorks onRequestQuote={onRequestQuote} />
    </div>
  );
};
