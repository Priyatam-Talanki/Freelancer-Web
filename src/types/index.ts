// Types for Orion

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string;
  requiredSkills: string[];
  budget: {
    type: 'fixed' | 'hourly';
    min: number;
    max: number;
    currency: string;
  };
  duration: string;
  experienceLevel: 'Entry' | 'Intermediate' | 'Expert';
  client?: {
    name: string;
    company?: string;
  };
  featured?: boolean;
}

export type Project = PortfolioProject;

export type InquiryStatus = 'new' | 'in_progress' | 'completed' | 'archived';

export interface ProjectInquiryRecord {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  projectType: string;
  selectedPackage?: string;
  description: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface ProjectInquiry {
  id?: string;
  fullName: string;
  email?: string;
  phone: string;
  projectType: string;
  selectedPackage?: string;
  description: string;
  createdAt?: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}
