import React from 'react';
import { ContactSection } from '../components/home/ContactSection';

export interface ContactPageProps {
  onOpenInquiryModal: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onOpenInquiryModal }) => {
  return (
    <div className="py-8 sm:py-12">
      <ContactSection onOpenInquiryModal={onOpenInquiryModal} />
    </div>
  );
};
