import React from 'react';
import { FinalWorldEntry } from '../components/home/FinalWorldEntry';

export interface AboutPageProps {
  onStartProject: () => void;
  onExploreWork: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onStartProject, onExploreWork }) => {
  return (
    <div className="py-8 sm:py-12">
      <FinalWorldEntry onStartProject={onStartProject} onExploreWork={onExploreWork} />
    </div>
  );
};
