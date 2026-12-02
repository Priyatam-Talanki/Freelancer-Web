import React from 'react';
import { PortfolioProject } from '../../types';
import { Modal } from '../ui/Modal';
import { BookOpen, Clock, CheckCircle2, Send } from 'lucide-react';

export interface ProjectDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: PortfolioProject | null;
  onRequestSimilar?: (title: string) => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  isOpen,
  onClose,
  project,
  onRequestSimilar,
}) => {
  if (!project) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#A64B2A]" />
          <span className="font-serif font-bold text-xl text-[#2B231D]">Project Case Folio</span>
        </div>
      }
      subtitle={`Deliverable: ${project.title}`}
      maxWidth="lg"
    >
      <div className="space-y-6 text-left">
        {/* Summary Paper Box */}
        <div className="p-5 bg-[#F6F1E7] border border-[#D8CCB8] rounded-xl space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="workshop-stamp px-2.5 py-0.5 rounded text-xs font-bold">
              {project.category}
            </span>
            <span className="font-mono text-xs text-[#2F5233] font-bold">
              Investment: ₹{project.budget.max.toLocaleString('en-IN')} INR
            </span>
          </div>
          <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[#F6F1E7] rounded-xl border border-[#D8CCB8] space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8A7B6D] block">
              Timeline &amp; Delivery
            </span>
            <div className="flex items-center gap-2 text-[#2B231D] text-sm font-semibold">
              <Clock className="w-4 h-4 text-[#A64B2A]" />
              <span>{project.duration}</span>
            </div>
          </div>

          <div className="p-4 bg-[#F6F1E7] rounded-xl border border-[#D8CCB8] space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#8A7B6D] block">
              Production Status
            </span>
            <div className="flex items-center gap-2 text-[#2F5233] text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#2F5233]" />
              <span>Delivered &amp; Live</span>
            </div>
          </div>
        </div>

        {/* Tools Used */}
        <div>
          <span className="font-mono text-xs font-bold text-[#5E5146] uppercase tracking-wider block mb-2.5">
            Tools &amp; Craft Used
          </span>
          <div className="flex flex-wrap gap-2">
            {project.requiredSkills.map((skill) => (
              <span
                key={skill}
                className="font-mono text-xs bg-[#EDE5D5] border border-[#D8CCB8] px-3 py-1 rounded-lg text-[#2B231D]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-dashed border-[#D8CCB8]">
          <button
            type="button"
            onClick={onClose}
            className="btn-workshop-secondary py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestSimilar?.(project.title);
            }}
            className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Request a Similar Website</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ProjectDetailsModal;
