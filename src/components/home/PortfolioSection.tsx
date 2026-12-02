import React from 'react';
import { PortfolioProject } from '../../types';
import { Feather } from 'lucide-react';
import { WorkshopBook } from '../journal/WorkshopBook';

export interface PortfolioSectionProps {
  projects: PortfolioProject[];
  onViewProject: (project: PortfolioProject) => void;
  onRequestQuote: (planOrTitle?: string) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  projects,
  onViewProject,
  onRequestQuote,
}) => {
  return (
    <section id="portfolio" className="pt-14 sm:pt-20 pb-8 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-[#A64B2A] font-bold block mb-2">
              Chapter I • The Scroll-Driven Work Book
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B231D] tracking-tight mb-2.5">
              Scroll to open &amp; turn{' '}
              <span className="italic text-[#A64B2A] font-semibold">our workshop book.</span>
            </h2>
            <p className="font-editorial text-sm sm:text-base text-[#5E5146] leading-relaxed">
              Simply scroll down—the leather cover opens, each cotton page turns at reading pace, and the back cover closes neatly before the next chapter.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRequestQuote()}
            className="btn-workshop-secondary self-start md:self-auto px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Feather className="w-4 h-4 text-[#A64B2A]" />
            <span>Request a Custom Build</span>
          </button>
        </div>
      </div>

      {/* Full-Bleed Sticky Scroll-Driven 3D Physics Book */}
      <WorkshopBook
        projects={projects}
        onViewProject={onViewProject}
        onRequestSimilar={(planOrTitle) => onRequestQuote(planOrTitle)}
      />
    </section>
  );
};
