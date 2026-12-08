import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Clock,
  PauseCircle,
  AlertCircle,
  Circle,
  CheckCircle2,
  MessageSquareWarning,
  Flag,
} from 'lucide-react';
import { ProjectMilestone, ProjectStage, StageStatus } from '../../admin/types';

export interface ProjectJourneyFlowchartProps {
  projectId: string;
  stages: ProjectStage[];
  milestones: ProjectMilestone[];
  onApproveStage: (
    stageId: string,
    decision: 'approved' | 'changes_requested',
    note: string
  ) => Promise<void>;
}

const NODE_STYLES: Record<
  StageStatus,
  { ring: string; bg: string; text: string; badge: string; line: string }
> = {
  Completed: {
    ring: 'border-[#2F5233]',
    bg: 'bg-[#2F5233] text-[#FBF8F1]',
    text: 'text-[#2F5233]',
    badge: 'bg-[#E5EFE6] text-[#2F5233]',
    line: 'bg-[#2F5233]',
  },
  Active: {
    ring: 'border-[#2563EB]',
    bg: 'bg-[#2563EB] text-white',
    text: 'text-[#1D4ED8]',
    badge: 'bg-[#DBEAFE] text-[#1D4ED8]',
    line: 'bg-[#93C5FD]',
  },
  Upcoming: {
    ring: 'border-[#CBBFA9]',
    bg: 'bg-[#EDE5D5] text-[#8A7B6D]',
    text: 'text-[#8A7B6D]',
    badge: 'bg-[#EDE5D5] text-[#5E5146]',
    line: 'bg-[#D8CCB8]',
  },
  'On Hold': {
    ring: 'border-[#D97706]',
    bg: 'bg-[#D97706] text-white',
    text: 'text-[#B45309]',
    badge: 'bg-[#FEF3C7] text-[#B45309]',
    line: 'bg-[#FCD34D]',
  },
  'Requires Client Action': {
    ring: 'border-[#A64B2A]',
    bg: 'bg-[#A64B2A] text-[#FBF8F1]',
    text: 'text-[#863A1F]',
    badge: 'bg-[#F4E5DC] text-[#863A1F]',
    line: 'bg-[#A64B2A]',
  },
};

export const ProjectJourneyFlowchart: React.FC<ProjectJourneyFlowchartProps> = ({
  stages,
  milestones,
  onApproveStage,
}) => {
  const defaultSelected =
    stages.find((s) => s.status === 'Requires Client Action' || s.status === 'Active')?.id ||
    stages[0]?.id ||
    null;

  const [selectedStageId, setSelectedStageId] = useState<string | null>(defaultSelected);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const detailsCardRef = useRef<HTMLDivElement>(null);

  const handleSelectStage = (stageId: string) => {
    setSelectedStageId(stageId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => {
        detailsCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const selectedStage = stages.find((s) => s.id === selectedStageId) || stages[0] || null;
  const relatedMilestones = selectedStage
    ? milestones.filter((m) => m.stageId === selectedStage.id)
    : [];

  const renderNodeIcon = (status: StageStatus) => {
    switch (status) {
      case 'Completed':
        return <Check className="w-4 h-4 stroke-[3]" />;
      case 'Active':
        return <Clock className="w-4 h-4" />;
      case 'On Hold':
        return <PauseCircle className="w-4 h-4" />;
      case 'Requires Client Action':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Circle className="w-3.5 h-3.5" />;
    }
  };

  if (stages.length === 0) {
    return (
      <div className="journal-sheet rounded-2xl p-8 text-center border border-[#D8CCB8]">
        <p className="font-serif text-lg font-bold text-[#2B231D]">Project Journey Pending Setup</p>
        <p className="text-xs text-[#5E5146] mt-1">
          Your development stages will appear here as soon as Orion initializes the roadmap.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#A64B2A] font-bold">
            Interactive Roadmap
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#2B231D]">PROJECT JOURNEY</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E5EFE6] text-[#2F5233]">
            <span className="w-2 h-2 rounded-full bg-[#2F5233]" /> Completed
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1D4ED8]">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" /> Active
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4E5DC] text-[#863A1F]">
            <span className="w-2 h-2 rounded-full bg-[#A64B2A]" /> Action Needed
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309]">
            <span className="w-2 h-2 rounded-full bg-[#D97706]" /> On Hold
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDE5D5] text-[#5E5146]">
            <span className="w-2 h-2 rounded-full bg-[#B6A792]" /> Upcoming
          </span>
        </div>
      </div>

      {/* Interactive Split: Flowchart Tree + Selected Stage Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Connected Flowchart Nodes */}
        <div className="lg:col-span-6 journal-sheet rounded-2xl p-5 sm:p-6 border border-[#D8CCB8]">
          <div className="relative space-y-0">
            {stages.map((stage, idx) => {
              const style = NODE_STYLES[stage.status] || NODE_STYLES.Upcoming;
              const isSelected = selectedStage?.id === stage.id;
              const isLast = idx === stages.length - 1;

              return (
                <div key={stage.id} className="relative flex items-stretch gap-4">
                  {/* Connector Column */}
                  <div className="flex flex-col items-center">
                    <motion.button
                      type="button"
                      onClick={() => handleSelectStage(stage.id)}
                      animate={
                        stage.status === 'Active'
                          ? { boxShadow: ['0 0 0 0px rgba(37,99,235,0.35)', '0 0 0 8px rgba(37,99,235,0)'] }
                          : undefined
                      }
                      transition={stage.status === 'Active' ? { repeat: Infinity, duration: 1.8 } : undefined}
                      className={`w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 z-10 cursor-pointer transition-transform ${style.ring} ${style.bg} ${
                        isSelected ? 'scale-110 ring-4 ring-[#A64B2A]/20' : ''
                      }`}
                      aria-label={`Inspect stage ${stage.name}`}
                    >
                      {renderNodeIcon(stage.status)}
                    </motion.button>
                    {!isLast && (
                      <div className={`w-0.5 flex-1 min-h-[28px] my-1 rounded-full ${style.line}`} />
                    )}
                  </div>

                  {/* Stage Node Card */}
                  <button
                    type="button"
                    onClick={() => handleSelectStage(stage.id)}
                    className={`flex-1 text-left mb-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FBF8F1] border-[#A64B2A] shadow-sm'
                        : 'bg-[#F6F1E7]/70 border-[#E3D7C3] hover:border-[#CBBFA9] hover:bg-[#FBF8F1]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#8A7B6D]">
                        Stage {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${style.badge}`}>
                        {stage.status}
                      </span>
                    </div>
                    <p className="font-serif font-bold text-sm sm:text-base text-[#2B231D] mt-0.5">
                      {stage.name}
                    </p>
                    {(stage.expectedEndDate || stage.actualEndDate) && (
                      <p className="font-mono text-[10px] text-[#8A7B6D] mt-1">
                        {stage.actualEndDate
                          ? `Completed: ${stage.actualEndDate}`
                          : `Target: ${stage.expectedEndDate}`}
                      </p>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sticky Stage Detail Panel */}
        {selectedStage && (
          <div
            ref={detailsCardRef}
            className="lg:col-span-6 lg:sticky lg:top-24 journal-sheet rounded-2xl p-5 sm:p-6 border-2 border-[#CBBFA9] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#A64B2A] font-bold">
                Stage {selectedStage.order} Details
              </span>
              <span
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold ${
                  (NODE_STYLES[selectedStage.status] || NODE_STYLES.Upcoming).badge
                }`}
              >
                {selectedStage.status}
              </span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-[#2B231D]">{selectedStage.name}</h3>
            <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
              {selectedStage.description || 'Development milestone stage in your Orion project.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[#F6F1E7]">
                <span className="text-[#8A7B6D] block text-[10px]">Start Date</span>
                <strong>{selectedStage.startDate || 'TBD'}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F1E7]">
                <span className="text-[#8A7B6D] block text-[10px]">Expected</span>
                <strong>{selectedStage.expectedEndDate || 'TBD'}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#F6F1E7]">
                <span className="text-[#8A7B6D] block text-[10px]">Completed</span>
                <strong>{selectedStage.actualEndDate || '—'}</strong>
              </div>
            </div>

            {selectedStage.clientUpdate && (
              <div className="p-4 rounded-xl bg-[#E5EFE6]/70 border border-[#2F5233]/25 text-xs text-[#2B231D]">
                <span className="font-mono text-[10px] uppercase font-bold text-[#2F5233] block mb-1">
                  Latest Team Update
                </span>
                <p className="leading-relaxed">{selectedStage.clientUpdate}</p>
              </div>
            )}

            {relatedMilestones.length > 0 && (
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-[#8A7B6D] block">
                  Related Milestones
                </span>
                {relatedMilestones.map((ms) => (
                  <div key={ms.id} className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] text-xs flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2">
                      <Flag className={`w-3.5 h-3.5 ${ms.completed || ms.status === 'Completed' ? 'text-[#2F5233]' : 'text-[#A64B2A]'}`} />
                      <strong className="text-[#2B231D]">{ms.title}</strong>
                    </span>
                    <span className="font-mono text-[10px] text-[#5E5146]">{ms.status || (ms.completed ? 'Completed' : 'Upcoming')}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Client Approval Actions */}
            {(selectedStage.approvalRequired || selectedStage.status === 'Requires Client Action') && (
              <div className="p-4 rounded-2xl bg-[#F4E5DC]/70 border border-[#A64B2A]/40 space-y-3">
                <p className="font-serif font-bold text-sm text-[#863A1F]">
                  Client Review &amp; Approval
                </p>

                {selectedStage.approvalStatus === 'approved' ? (
                  <p className="text-xs font-mono text-[#2F5233] font-bold">
                    ✓ Approved on {selectedStage.approvedAt ? new Date(selectedStage.approvedAt).toLocaleString() : 'record'}
                  </p>
                ) : (
                  <>
                    <textarea
                      rows={2}
                      placeholder="Optional note or requested changes..."
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      className="w-full bg-[#FBF8F1] border border-[#CBBFA9] rounded-xl px-3 py-2 text-xs text-[#2B231D] outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          setSubmitting(true);
                          try {
                            await onApproveStage(selectedStage.id, 'approved', feedbackNote);
                            setFeedbackNote('');
                          } finally {
                            setSubmitting(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> <span>Approve Stage</span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          setSubmitting(true);
                          try {
                            await onApproveStage(selectedStage.id, 'changes_requested', feedbackNote);
                            setFeedbackNote('');
                          } finally {
                            setSubmitting(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#FBF8F1] border border-[#A64B2A] text-[#863A1F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquareWarning className="w-4 h-4" /> <span>Request Changes</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
