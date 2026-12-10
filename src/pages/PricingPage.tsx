import React from 'react';
import { PricingSection } from '../components/home/PricingSection';
import { InteractiveEstimator } from '../components/journal/InteractiveEstimator';
import { WorkshopFAQ } from '../components/journal/WorkshopFAQ';

export interface PricingPageProps {
  onSelectPlan: (planName: string, price: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onSelectPlan }) => {
  return (
    <div className="pb-12">
      <section className="py-14 sm:py-20 border-b border-[#D8CCB8] text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B231D] tracking-tight mb-4">
            Clear packages,{' '}
            <span className="italic text-[#A64B2A] font-semibold">written in ink.</span>
          </h1>
          <p className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed">
            Every package includes 1 full year of technical support with no hidden agency charges.
          </p>
        </div>
      </section>

      <PricingSection onSelectPlan={onSelectPlan} />

      <InteractiveEstimator
        onSendEstimate={(summary) => {
          onSelectPlan(summary, 'Custom Estimate');
        }}
      />

      <WorkshopFAQ />
    </div>
  );
};
