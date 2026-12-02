import React from 'react';
import { BookOpen } from 'lucide-react';
import { PortfolioSection } from '../components/home/PortfolioSection';
import { PortfolioProject } from '../types';

export interface PortfolioPageProps {
  projects: PortfolioProject[];
  onViewProject: (project: PortfolioProject) => void;
  onRequestQuote: (planOrTitle?: string) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  projects,
  onViewProject,
  onRequestQuote,
}) => {
  return (
    <div className="pb-12">
      <section className="py-14 sm:py-20 border-b border-[#D8CCB8] text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md workshop-stamp text-xs font-bold mb-5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Studio Archive • Open Work Book</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#2B231D] tracking-tight mb-4">
            Browse our{' '}
            <span className="italic text-[#A64B2A] font-semibold">workshop spreads.</span>
          </h1>
          <p className="font-editorial text-base sm:text-lg text-[#5E5146] leading-relaxed">
            Flip through our sample website blueprints and delivered builds to see what fits your business best.
          </p>
        </div>
      </section>

      <PortfolioSection
        projects={projects}
        onViewProject={onViewProject}
        onRequestQuote={onRequestQuote}
      />
    </div>
  );
};
