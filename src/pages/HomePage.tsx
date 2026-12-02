import React from 'react';
import { RobloxHero } from '../components/home/RobloxHero';
import { CategoryIslands } from '../components/home/CategoryIslands';
import { PortfolioSection } from '../components/home/PortfolioSection';
import { HowWorldWorks } from '../components/home/HowWorldWorks';
import { PricingSection } from '../components/home/PricingSection';
import { FinalWorldEntry } from '../components/home/FinalWorldEntry';
import { ContactSection } from '../components/home/ContactSection';
import { ComfortComparison } from '../components/journal/ComfortComparison';
import { InteractiveEstimator } from '../components/journal/InteractiveEstimator';
import { WorkshopFAQ } from '../components/journal/WorkshopFAQ';
import { PortfolioProject } from '../types';
import { useNavigate } from 'react-router-dom';

export interface HomePageProps {
  projects: PortfolioProject[];
  onViewProject: (project: PortfolioProject) => void;
  onOpenInquiry: (plan?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  onViewProject,
  onOpenInquiry,
}) => {
  const navigate = useNavigate();

  return (
    <>
      <RobloxHero
        onStartProject={() => onOpenInquiry()}
        onExploreServices={() => navigate('/services')}
      />

      {/* Interactive Human Page-Turn Work Book */}
      <PortfolioSection
        projects={projects}
        onViewProject={onViewProject}
        onRequestQuote={(plan) => onOpenInquiry(plan)}
      />

      {/* Services Index Cards */}
      <CategoryIslands onSelectIsland={() => navigate('/portfolio')} />

      {/* Why Human-Comfortable Design Matters */}
      <ComfortComparison />

      {/* 6-Step Calm Delivery Process */}
      <HowWorldWorks onRequestQuote={() => onOpenInquiry()} />

      {/* Fixed INR Rate Ledger */}
      <PricingSection
        onSelectPlan={(planName, price) => {
          onOpenInquiry(`${planName} (${price})`);
        }}
      />

      {/* Interactive 30-Second Budget & Timeline Calculator */}
      <InteractiveEstimator
        onSendEstimate={(summary) => {
          onOpenInquiry(summary);
        }}
      />

      {/* Plain-English FAQ Accordion */}
      <WorkshopFAQ />

      {/* Studio Maker's Letter */}
      <FinalWorldEntry
        onStartProject={() => onOpenInquiry()}
        onExploreWork={() => navigate('/portfolio')}
      />

      {/* Vintage Postcard Direct Contact */}
      <ContactSection onOpenInquiryModal={() => onOpenInquiry()} />
    </>
  );
};
