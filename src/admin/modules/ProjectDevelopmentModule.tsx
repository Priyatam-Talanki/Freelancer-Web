import React, { useState } from 'react';
import {
  Plus,
  Search,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Upload,
  Flag,
  Percent,
  FileText,
  UserPlus,
} from 'lucide-react';
import {
  AdminBootstrapData,
  AdminProject,
  ProjectStage,
  ProjectStatus,
  StageStatus,
} from '../types';
import { adminApi, formatMoney, readFileAsDataUrl } from '../api';
import { AdminCheckbox, AdminSelect } from '../components/AdminControls';
import { previewReducingBalanceEmi } from '../../lib/emiCalculator';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Enquiry',
  'Quotation',
  'Awaiting Advance',
  'Confirmed',
  'In Progress',
  'Under Review',
  'Completed',
  'Cancelled',
];

const STAGE_STATUSES: StageStatus[] = [
  'Upcoming',
  'Active',
  'Completed',
  'On Hold',
  'Requires Client Action',
];

const DOC_CATEGORIES = [
  'Quotation',
  'Invoice',
  'Agreement',
  'Design Preview',
  'Development Doc',
  'Final Deliverable',
  'Project Report',
];

export interface ProjectDevelopmentModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ProjectDevelopmentModule: React.FC<ProjectDevelopmentModuleProps> = ({
  data,
  onUpdate,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'stages' | 'milestones' | 'emi' | 'documents'>('stages');

  // Create Project Form
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState('');
  const [createInlineClient, setCreateInlineClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientPassword, setNewClientPassword] = useState('');
  const [category, setCategory] = useState('Business Website');
  const [scope, setScope] = useState('');
  const [description, setDescription] = useState('');
  const [clientDescription, setClientDescription] = useState('');
  const [quotationAmount, setQuotationAmount] = useState('');
  const [advanceRequired, setAdvanceRequired] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('50% advance, 50% on delivery');
  const [assignedTeam, setAssignedTeam] = useState('Orion Core Team');
  const [internalNotes, setInternalNotes] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [deliveryDate, setDeliveryDate] = useState('');
  const [enableEmiOnCreate, setEnableEmiOnCreate] = useState(false);

  // Add Stage Form
  const [newStageName, setNewStageName] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');

  // Add Milestone Form
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msTargetDate, setMsTargetDate] = useState('');
  const [msStageId, setMsStageId] = useState('');
  const [msClientNotes, setMsClientNotes] = useState('');
  const [msInternalNotes, setMsInternalNotes] = useState('');
  const [msApprovalReq, setMsApprovalReq] = useState(false);

  // Document Upload Form
  const [docCategory, setDocCategory] = useState('Final Deliverable');
  const [docVisible, setDocVisible] = useState(true);

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] focus:ring-2 focus:ring-[#A64B2A]/15 px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const clientMap = new Map(data.clients.map((c) => [c.id, c]));
  const ledgerMap = new Map(data.projectLedgers.map((l) => [l.projectId, l]));
  const todayIso = new Date().toISOString().slice(0, 10);

  const selectedProject = selectedId
    ? data.projects.find((p) => p.id === selectedId) || null
    : null;

  const patchProject = async (project: AdminProject, patch: Record<string, unknown>, toastMsg?: string) => {
    try {
      const next = await adminApi.updateProject(project.id, patch);
      onUpdate(next);
      if (toastMsg) onNotify('success', 'Saved', toastMsg);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  // ── PROJECT DETAIL WORKSPACE ──
  if (selectedProject) {
    const stages = selectedProject.stages || [];
    const ledger = ledgerMap.get(selectedProject.id);
    const client = clientMap.get(selectedProject.clientId);
    const emi = selectedProject.emi;

    const updateStage = (stageId: string, patch: Partial<ProjectStage>) => {
      const nextStages = stages.map((s) => (s.id === stageId ? { ...s, ...patch } : s));
      void patchProject(selectedProject, { stages: nextStages }, 'Stage updated & client timeline synced.');
    };

    const moveStage = (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= stages.length) return;
      const copy = [...stages];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      const reordered = copy.map((s, i) => ({ ...s, order: i + 1 }));
      void patchProject(selectedProject, { stages: reordered });
    };

    const removeStage = (stageId: string) => {
      if (!window.confirm('Remove this development stage?')) return;
      const nextStages = stages
        .filter((s) => s.id !== stageId)
        .map((s, i) => ({ ...s, order: i + 1 }));
      void patchProject(selectedProject, { stages: nextStages }, 'Stage removed.');
    };

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Project Development Overview</span>
        </button>

        {/* Project Summary Header */}
        <div className="journal-sheet rounded-2xl p-6 border-2 border-[#CBBFA9] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A64B2A]">
                {selectedProject.projectCode} • {selectedProject.category}
              </span>
              <h1 className="font-serif text-3xl font-bold text-[#2B231D]">{selectedProject.title}</h1>
              <p className="font-mono text-xs text-[#5E5146] mt-1">
                Client: <strong>{client?.name || 'Unassigned'}</strong>
                {client?.email ? ` (${client.email})` : ''} • Assigned: {selectedProject.assignedTeam || 'Orion Team'}
              </p>
            </div>
            <div className="w-full sm:w-52">
              <AdminSelect
                size="sm"
                label="Project Status"
                value={selectedProject.status}
                onChange={(v) => void patchProject(selectedProject, { status: v }, `Status → ${v}`)}
                options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F6F1E7]">
              <span className="font-mono text-[10px] text-[#8A7B6D] block">Quotation</span>
              <strong className="font-serif text-lg text-[#2B231D]">
                {formatMoney(selectedProject.quotationAmount, selectedProject.currency)}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-[#E5EFE6]">
              <span className="font-mono text-[10px] text-[#2F5233] block">Verified Paid</span>
              <strong className="font-serif text-lg text-[#2F5233]">
                {formatMoney(ledger?.netCollected || 0, selectedProject.currency)}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-[#F4E5DC]">
              <span className="font-mono text-[10px] text-[#863A1F] block">Remaining</span>
              <strong className="font-serif text-lg text-[#863A1F]">
                {formatMoney(ledger?.outstandingBalance || 0, selectedProject.currency)}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-[#EDE5D5]">
              <span className="font-mono text-[10px] text-[#5E5146] block">Auto Progress</span>
              <strong className="font-serif text-lg text-[#2B231D]">{selectedProject.progress}%</strong>
            </div>
          </div>
        </div>

        {/* Workspace Sub-Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'stages' as const, label: `Development Stages (${stages.length})` },
            { id: 'milestones' as const, label: `Milestones (${selectedProject.milestones.length})` },
            { id: 'emi' as const, label: `Optional EMI (${emi?.enabled ? 'Enabled' : 'Off'})` },
            { id: 'documents' as const, label: `Documents (${selectedProject.documents.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                detailTab === t.id
                  ? 'bg-[#2B231D] text-[#FBF8F1]'
                  : 'bg-[#FBF8F1] text-[#5E5146] border border-[#D8CCB8] hover:border-[#A64B2A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB 1: CONFIGURABLE 14-STAGE LIFECYCLE ── */}
        {detailTab === 'stages' && (
          <div className="space-y-4">
            <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8] flex flex-col sm:flex-row gap-2.5">
              <input
                placeholder="Add custom stage name (e.g. SEO Audit)"
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                className={inputClass}
              />
              <input
                placeholder="Short stage description"
                value={newStageDesc}
                onChange={(e) => setNewStageDesc(e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newStageName.trim()) return;
                  const newStage: ProjectStage = {
                    id: `stg_${Date.now()}`,
                    order: stages.length + 1,
                    name: newStageName.trim(),
                    description: newStageDesc.trim(),
                    status: 'Upcoming',
                    startDate: '',
                    expectedEndDate: '',
                    actualEndDate: '',
                    internalNotes: '',
                    clientUpdate: '',
                    approvalRequired: false,
                    approvalStatus: 'none',
                    weight: 5,
                  };
                  setNewStageName('');
                  setNewStageDesc('');
                  void patchProject(selectedProject, { stages: [...stages, newStage] }, 'Stage added.');
                }}
                className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
              >
                Add Stage
              </button>
            </div>

            {stages.map((stage, idx) => (
              <div
                key={stage.id}
                className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#EDE5D5] font-mono text-xs font-bold text-[#2B231D] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#2B231D]">{stage.name}</h3>
                      <p className="text-xs text-[#5E5146]">{stage.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-48">
                      <AdminSelect
                        size="sm"
                        ariaLabel="Stage status"
                        value={stage.status}
                        onChange={(val) => {
                          const nextStatus = val as StageStatus;
                          updateStage(stage.id, {
                            status: nextStatus,
                            actualEndDate:
                              nextStatus === 'Completed'
                                ? stage.actualEndDate || todayIso
                                : stage.actualEndDate,
                            approvalStatus:
                              nextStatus === 'Requires Client Action'
                                ? 'pending'
                                : stage.approvalStatus,
                            approvalRequired:
                              nextStatus === 'Requires Client Action' ? true : stage.approvalRequired,
                          });
                        }}
                        options={STAGE_STATUSES.map((s) => ({ value: s, label: s }))}
                      />
                    </div>
                    <button type="button" onClick={() => moveStage(idx, -1)} className="p-1.5 rounded-lg bg-[#EDE5D5] text-[#2B231D] cursor-pointer" title="Move Up">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveStage(idx, 1)} className="p-1.5 rounded-lg bg-[#EDE5D5] text-[#2B231D] cursor-pointer" title="Move Down">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => removeStage(stage.id)} className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer" title="Remove Stage">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {stage.approvalStatus !== 'none' && (
                  <div
                    className={`p-3 rounded-xl text-xs font-mono ${
                      stage.approvalStatus === 'approved'
                        ? 'bg-[#E5EFE6] text-[#2F5233]'
                        : stage.approvalStatus === 'changes_requested'
                          ? 'bg-[#F4E5DC] text-[#863A1F]'
                          : 'bg-[#F7EFE0] text-[#8A5A12]'
                    }`}
                  >
                    Client Approval: <strong className="uppercase">{stage.approvalStatus.replace('_', ' ')}</strong>
                    {stage.approvedBy ? ` by ${stage.approvedBy}` : ''}
                    {stage.approvedAt ? ` on ${new Date(stage.approvedAt).toLocaleString()}` : ''}
                    {stage.approvalNote ? ` — "${stage.approvalNote}"` : ''}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  <input
                    type="date"
                    value={stage.startDate}
                    onChange={(e) => updateStage(stage.id, { startDate: e.target.value })}
                    className={inputClass}
                    title="Stage Start Date"
                  />
                  <input
                    type="date"
                    value={stage.expectedEndDate}
                    onChange={(e) => updateStage(stage.id, { expectedEndDate: e.target.value })}
                    className={inputClass}
                    title="Expected Completion Date"
                  />
                  <input
                    placeholder="Client-visible update..."
                    defaultValue={stage.clientUpdate}
                    onBlur={(e) => {
                      if (e.target.value !== stage.clientUpdate) {
                        updateStage(stage.id, { clientUpdate: e.target.value });
                      }
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="Internal admin note (hidden from client)..."
                    defaultValue={stage.internalNotes || ''}
                    onBlur={(e) => {
                      if (e.target.value !== (stage.internalNotes || '')) {
                        updateStage(stage.id, { internalNotes: e.target.value });
                      }
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 2: MILESTONE MANAGEMENT ── */}
        {detailTab === 'milestones' && (
          <div className="space-y-4">
            <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
              <h2 className="font-serif text-lg font-bold text-[#2B231D]">Add Milestone</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input placeholder="Milestone Title *" value={msTitle} onChange={(e) => setMsTitle(e.target.value)} className={inputClass} />
                <AdminSelect
                  value={msStageId}
                  onChange={setMsStageId}
                  ariaLabel="Associated stage"
                  options={[
                    { value: '', label: 'Link to Stage (Optional)' },
                    ...stages.map((s) => ({ value: s.id, label: `${s.order}. ${s.name}` })),
                  ]}
                />
                <input type="date" value={msTargetDate} onChange={(e) => setMsTargetDate(e.target.value)} className={inputClass} title="Target Date" />
                <input placeholder="Description" value={msDesc} onChange={(e) => setMsDesc(e.target.value)} className={inputClass} />
                <input placeholder="Client-visible notes" value={msClientNotes} onChange={(e) => setMsClientNotes(e.target.value)} className={inputClass} />
                <input placeholder="Internal admin notes" value={msInternalNotes} onChange={(e) => setMsInternalNotes(e.target.value)} className={inputClass} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <AdminCheckbox checked={msApprovalReq} onChange={setMsApprovalReq} label="Requires Client Approval" />
                <button
                  type="button"
                  onClick={() => {
                    if (!msTitle.trim()) return;
                    const newMs = {
                      id: `ms_${Date.now()}`,
                      title: msTitle.trim(),
                      description: msDesc.trim(),
                      stageId: msStageId,
                      dueDate: msTargetDate,
                      targetDate: msTargetDate,
                      status: 'Upcoming' as const,
                      approvalRequired: msApprovalReq,
                      clientNotes: msClientNotes.trim(),
                      internalNotes: msInternalNotes.trim(),
                      completed: false,
                    };
                    setMsTitle('');
                    setMsDesc('');
                    setMsClientNotes('');
                    setMsInternalNotes('');
                    void patchProject(
                      selectedProject,
                      { milestones: [...selectedProject.milestones, newMs] },
                      'Milestone added & progress recalculated.'
                    );
                  }}
                  className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Add Milestone
                </button>
              </div>
            </div>

            {selectedProject.milestones.map((ms) => (
              <div key={ms.id} className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Flag className={`w-4 h-4 ${ms.completed || ms.status === 'Completed' ? 'text-[#2F5233]' : 'text-[#A64B2A]'}`} />
                    <strong className="font-serif text-base text-[#2B231D]">{ms.title}</strong>
                    {ms.targetDate && <span className="font-mono text-[11px] text-[#8A7B6D]">Target: {ms.targetDate}</span>}
                  </div>
                  {ms.clientNotes && <p className="text-xs text-[#5E5146] mt-1">Client note: {ms.clientNotes}</p>}
                  {ms.internalNotes && <p className="font-mono text-[11px] text-[#8A7B6D]">Internal: {ms.internalNotes}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-36">
                    <AdminSelect
                      size="sm"
                      ariaLabel="Milestone status"
                      value={ms.status || (ms.completed ? 'Completed' : 'Upcoming')}
                      onChange={(val) => {
                        const updated = selectedProject.milestones.map((m) =>
                          m.id === ms.id
                            ? {
                                ...m,
                                status: val,
                                completed: val === 'Completed',
                                completionDate: val === 'Completed' ? todayIso : m.completionDate,
                              }
                            : m
                        );
                        void patchProject(selectedProject, { milestones: updated }, 'Milestone updated.');
                      }}
                      options={[
                        { value: 'Upcoming', label: 'Upcoming' },
                        { value: 'In Progress', label: 'In Progress' },
                        { value: 'Completed', label: 'Completed' },
                        { value: 'On Hold', label: 'On Hold' },
                      ]}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void patchProject(selectedProject, {
                        milestones: selectedProject.milestones.filter((m) => m.id !== ms.id),
                      })
                    }
                    className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 3: OPTIONAL EMI CONFIGURATION (2%/month Reducing Balance) ── */}
        {detailTab === 'emi' && (
          <EmiConfigPanel
            project={selectedProject}
            onSaveEmi={async (cfg) => {
              try {
                const next = await adminApi.updateProjectEmi(selectedProject.id, cfg);
                onUpdate(next);
                onNotify('success', 'EMI Updated', 'Project EMI configuration saved.');
              } catch (err) {
                onNotify('error', 'Error', err instanceof Error ? err.message : 'Failed to save EMI.');
              }
            }}
            onDecideEarly={async (requestId, status) => {
              try {
                const next = await adminApi.decideEarlyRepayment(selectedProject.id, requestId, status);
                onUpdate(next);
                onNotify('success', `Early Repayment ${status}`, 'Client has been notified.');
              } catch (err) {
                onNotify('error', 'Error', err instanceof Error ? err.message : 'Failed.');
              }
            }}
          />
        )}

        {/* ── TAB 4: PROJECT DOCUMENTS & DELIVERABLES ── */}
        {detailTab === 'documents' && (
          <div className="space-y-4">
            <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] flex flex-wrap items-center gap-3">
              <div className="w-52">
                <AdminSelect
                  size="sm"
                  value={docCategory}
                  onChange={setDocCategory}
                  options={DOC_CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
              </div>
              <AdminCheckbox checked={docVisible} onChange={setDocVisible} label="Visible to Client" />
              <label className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Upload File</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const dataUrl = await readFileAsDataUrl(f);
                    const newDoc = {
                      id: `doc_${Date.now()}`,
                      name: f.name,
                      category: docCategory,
                      uploadedBy: 'admin' as const,
                      clientVisible: docVisible,
                      dataUrl,
                      uploadedAt: new Date().toISOString(),
                    };
                    void patchProject(
                      selectedProject,
                      { documents: [newDoc, ...selectedProject.documents] },
                      `${f.name} uploaded.`
                    );
                  }}
                />
              </label>
            </div>

            <div className="space-y-2">
              {selectedProject.documents.map((doc) => (
                <div key={doc.id} className="journal-sheet rounded-xl p-4 border border-[#D8CCB8] flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-[#A64B2A]" />
                    <div>
                      <strong className="text-[#2B231D]">{doc.name}</strong>
                      <p className="font-mono text-[10px] text-[#8A7B6D]">
                        {doc.category || 'Document'} • {doc.clientVisible !== false ? 'Client Visible' : 'Admin Only'} • {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {doc.dataUrl && (
                      <a href={doc.dataUrl} download={doc.name} className="px-2.5 py-1 rounded-lg bg-[#EDE5D5] font-mono text-[#2B231D]">
                        Download
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void patchProject(selectedProject, {
                          documents: selectedProject.documents.filter((d) => d.id !== doc.id),
                        })
                      }
                      className="text-[#863A1F] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── PROJECT OVERVIEW & LISTING ──
  const totalProjects = data.projects.length;
  const activeCount = data.projects.filter((p) => !['Completed', 'Cancelled'].includes(p.status)).length;
  const inDevCount = data.projects.filter((p) => p.status === 'In Progress').length;
  const awaitingApprovalCount = data.projects.filter((p) =>
    (p.stages || []).some((s) => s.status === 'Requires Client Action' || s.approvalStatus === 'pending')
  ).length;
  const onHoldCount = data.projects.filter((p) =>
    (p.stages || []).some((s) => s.status === 'On Hold')
  ).length;
  const completedCount = data.projects.filter((p) => p.status === 'Completed').length;
  const overdueCount = data.projects.filter(
    (p) => p.deliveryDate && p.deliveryDate < todayIso && !['Completed', 'Cancelled'].includes(p.status)
  ).length;

  const filtered = data.projects.filter((p) => {
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const cName = clientMap.get(p.clientId)?.name || '';
    return (
      p.title.toLowerCase().includes(q) ||
      (p.projectCode || '').toLowerCase().includes(q) ||
      cName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Project Development</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Central control workspace for development lifecycles, 14-stage workflows, milestones, documents, and EMI schedules.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="btn-workshop-primary px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showCreate ? 'Close Form' : 'Create New Project'}</span>
        </button>
      </div>

      {/* Overview Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total', val: totalProjects, tone: 'text-[#2B231D]' },
          { label: 'Active', val: activeCount, tone: 'text-[#A64B2A]' },
          { label: 'In Dev', val: inDevCount, tone: 'text-[#2B231D]' },
          { label: 'Awaiting Approval', val: awaitingApprovalCount, tone: 'text-[#8A5A12]' },
          { label: 'On Hold', val: onHoldCount, tone: 'text-[#8A5A12]' },
          { label: 'Completed', val: completedCount, tone: 'text-[#2F5233]' },
          { label: 'Overdue', val: overdueCount, tone: 'text-[#863A1F]' },
        ].map((k) => (
          <div key={k.label} className="journal-sheet rounded-xl p-3.5 border border-[#D8CCB8]">
            <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">{k.label}</span>
            <strong className={`font-serif text-2xl ${k.tone}`}>{k.val}</strong>
          </div>
        ))}
      </div>

      {/* Comprehensive Create Project Form */}
      {showCreate && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const next = await adminApi.createProject({
                title,
                clientId: createInlineClient ? '' : clientId,
                newClient: createInlineClient
                  ? {
                      name: newClientName,
                      email: newClientEmail,
                      phone: newClientPhone,
                      clientCode: newClientPassword.trim().toUpperCase(),
                    }
                  : undefined,
                category,
                scope,
                description,
                clientDescription: clientDescription || description,
                quotationAmount: Number(quotationAmount) || 0,
                advanceRequired: Number(advanceRequired) || 0,
                paymentTerms,
                assignedTeam,
                internalNotes,
                startDate,
                deliveryDate,
                status: 'In Progress',
                emi: enableEmiOnCreate
                  ? {
                      enabled: true,
                      eligibleAmount: Number(quotationAmount) || 0,
                      minAdvance: Number(advanceRequired) || 0,
                      monthlyInterestRate: 2,
                      installmentsCount: 6,
                    }
                  : null,
              });
              onUpdate(next);
              onNotify('success', 'Project Created', `"${title}" initialized with 14-stage workflow.`);
              setTitle('');
              setScope('');
              setDescription('');
              setClientDescription('');
              setQuotationAmount('');
              setAdvanceRequired('');
              setInternalNotes('');
              setShowCreate(false);
            } catch (err) {
              onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not create project.');
            }
          }}
          className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-[#2B231D]">Create New Project</h2>
            <AdminCheckbox
              checked={createInlineClient}
              onChange={setCreateInlineClient}
              label="Create & Invite New Client Account"
            />
          </div>

          {createInlineClient ? (
            <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input required placeholder="New Client Name *" value={newClientName} onChange={(e) => setNewClientName(e.target.value)} className={inputClass} />
              <input type="email" placeholder="Client Email (Optional)" value={newClientEmail} onChange={(e) => setNewClientEmail(e.target.value)} className={inputClass} />
              <input placeholder="Client Phone / WhatsApp" value={newClientPhone} onChange={(e) => setNewClientPhone(e.target.value)} className={inputClass} />
              <input required minLength={4} placeholder="Client Access Code (e.g. ORN-8K4P) *" value={newClientPassword} onChange={(e) => setNewClientPassword(e.target.value.toUpperCase())} className={`${inputClass} font-mono uppercase`} />
            </div>
          ) : (
            <AdminSelect
              label="Select Existing Client"
              value={clientId}
              onChange={setClientId}
              options={[
                { value: '', label: 'Select Client (or toggle Create New Client above)' },
                ...data.clients.map((c) => ({ value: c.id, label: c.name, hint: c.email || c.company })),
              ]}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <input required placeholder="Project Name *" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            <input placeholder="Category (e.g. E-Commerce, 3D Web)" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
            <input placeholder="Assigned Team / Developer" value={assignedTeam} onChange={(e) => setAssignedTeam(e.target.value)} className={inputClass} />
            <input type="number" min="0" placeholder="Total Quotation (INR)" value={quotationAmount} onChange={(e) => setQuotationAmount(e.target.value)} className={inputClass} />
            <input type="number" min="0" placeholder="Advance Required (INR)" value={advanceRequired} onChange={(e) => setAdvanceRequired(e.target.value)} className={inputClass} />
            <input placeholder="Payment Terms" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className={inputClass} />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} aria-label="Start Date" />
            <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className={inputClass} aria-label="Expected Delivery Date" />
            <input placeholder="Project Scope Summary" value={scope} onChange={(e) => setScope(e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea rows={2} placeholder="Client-visible project description..." value={clientDescription} onChange={(e) => setClientDescription(e.target.value)} className={inputClass} />
            <textarea rows={2} placeholder="Internal admin notes (never shown to client)..." value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className={inputClass} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <AdminCheckbox
              checked={enableEmiOnCreate}
              onChange={setEnableEmiOnCreate}
              label="Enable Optional EMI (2%/month reducing balance)"
              description="Clients can choose Full, Advance + Balance, or Monthly EMI"
            />
            <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <UserPlus className="w-4 h-4" />
              <span>Create Project &amp; 14-Stage Workflow</span>
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search by ID, project, client, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="w-full md:w-52">
          <AdminSelect
            size="sm"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as 'All' | ProjectStatus)}
            options={[{ value: 'All', label: 'All Statuses' }, ...PROJECT_STATUSES.map((s) => ({ value: s, label: s }))]}
          />
        </div>
      </div>

      {/* Project Listing Table */}
      {filtered.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No projects yet</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Click <strong>Create New Project</strong> above to start tracking stages, milestones, documents, and client portal progress.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const ledger = ledgerMap.get(p.id);
            const client = clientMap.get(p.clientId);
            const isOverdue = p.deliveryDate && p.deliveryDate < todayIso && !['Completed', 'Cancelled'].includes(p.status);
            return (
              <div
                key={p.id}
                className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] hover:border-[#A64B2A] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#EDE5D5] text-[#2B231D]">
                      {p.projectCode}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-[#2B231D]">{p.title}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#E5EFE6] font-mono text-[10px] font-bold text-[#2F5233]">
                      {p.status}
                    </span>
                    {isOverdue && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F4E5DC] font-mono text-[10px] font-bold text-[#863A1F]">
                        <AlertTriangle className="w-3 h-3" /> Overdue
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs text-[#5E5146]">
                    Client: {client?.name || 'Unassigned'} • Stage: <strong>{p.currentStageName}</strong> • Progress: <strong>{p.progress}%</strong>
                  </p>
                  <p className="font-mono text-[11px] text-[#8A7B6D]">
                    Value: {formatMoney(p.quotationAmount, p.currency)} • Paid: {formatMoney(ledger?.netCollected || 0, p.currency)} • Remaining: {formatMoney(ledger?.outstandingBalance || 0, p.currency)} • Start: {p.startDate}
                    {p.deliveryDate ? ` • Delivery: ${p.deliveryDate}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Manage Workflow
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${p.title}"?`)) return;
                      onUpdate(await adminApi.deleteProject(p.id));
                    }}
                    className="p-2 rounded-xl bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── Inline Admin EMI Configurator Subcomponent ──
const EmiConfigPanel: React.FC<{
  project: AdminProject;
  onSaveEmi: (cfg: Record<string, unknown>) => Promise<void>;
  onDecideEarly: (requestId: string, status: 'Approved' | 'Rejected') => Promise<void>;
}> = ({ project, onSaveEmi, onDecideEarly }) => {
  const [enabled, setEnabled] = useState(Boolean(project.emi?.enabled));
  const [eligibleAmount, setEligibleAmount] = useState(String(project.emi?.eligibleAmount || project.quotationAmount || 0));
  const [minAdvance, setMinAdvance] = useState(String(project.emi?.minAdvance ?? project.advanceRequired ?? 0));
  const [rate, setRate] = useState(String(project.emi?.monthlyInterestRate ?? 2));
  const [installments, setInstallments] = useState(String(project.emi?.installmentsCount || 6));
  const [firstDate, setFirstDate] = useState(project.emi?.firstInstallmentDate || new Date().toISOString().slice(0, 10));
  const [dueDay, setDueDay] = useState(String(project.emi?.monthlyDueDay || 5));
  const [terms, setTerms] = useState(project.emi?.terms || 'Reducing-balance EMI at 2% per month.');

  const preview = previewReducingBalanceEmi({
    projectValue: Number(eligibleAmount) || 0,
    advancePayment: Number(minAdvance) || 0,
    monthlyInterestRatePercent: Number(rate) || 0,
    installmentsCount: Number(installments) || 6,
    firstInstallmentDate: firstDate,
    monthlyDueDay: Number(dueDay) || 5,
  });

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  return (
    <div className="space-y-5">
      <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Percent className="w-5 h-5 text-[#A64B2A]" />
            <h2 className="font-serif text-xl font-bold text-[#2B231D]">Optional EMI Configuration</h2>
          </div>
          <AdminCheckbox checked={enabled} onChange={setEnabled} label="Enable Optional EMI for Client" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Eligible Project Amount</label>
            <input type="number" value={eligibleAmount} onChange={(e) => setEligibleAmount(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Minimum Advance Payment</label>
            <input type="number" value={minAdvance} onChange={(e) => setMinAdvance(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Monthly Interest Rate (%)</label>
            <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Installments (Months)</label>
            <input type="number" min="2" max="36" value={installments} onChange={(e) => setInstallments(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">First Installment Date</label>
            <input type="date" value={firstDate} onChange={(e) => setFirstDate(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Monthly Due Day (1–28)</label>
            <input type="number" min="1" max="28" value={dueDay} onChange={(e) => setDueDay(e.target.value)} className={inputClass} />
          </div>
        </div>
        <input placeholder="Additional EMI terms..." value={terms} onChange={(e) => setTerms(e.target.value)} className={inputClass} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#F6F1E7] text-xs font-mono">
          <div><span className="text-[#8A7B6D] block">Financed Principal</span><strong>{formatMoney(preview.principal, project.currency)}</strong></div>
          <div><span className="text-[#8A7B6D] block">Monthly EMI</span><strong className="text-[#A64B2A]">{formatMoney(preview.monthlyEmi, project.currency)}</strong></div>
          <div><span className="text-[#8A7B6D] block">Total Interest</span><strong>{formatMoney(preview.totalInterest, project.currency)}</strong></div>
          <div><span className="text-[#8A7B6D] block">Total w/ Advance</span><strong className="text-[#2F5233]">{formatMoney(preview.totalProjectCostWithInterest, project.currency)}</strong></div>
        </div>

        <button
          type="button"
          onClick={() =>
            void onSaveEmi({
              enabled,
              eligibleAmount: Number(eligibleAmount),
              minAdvance: Number(minAdvance),
              monthlyInterestRate: Number(rate),
              installmentsCount: Number(installments),
              firstInstallmentDate: firstDate,
              monthlyDueDay: Number(dueDay),
              terms,
            })
          }
          className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
        >
          Save EMI Arrangement
        </button>
      </div>

      {/* Early Repayment Requests */}
      {(project.emi?.earlyRepaymentRequests || []).length > 0 && (
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <h3 className="font-serif text-lg font-bold text-[#2B231D]">Early Repayment Requests</h3>
          {project.emi?.earlyRepaymentRequests?.map((req) => (
            <div key={req.id} className="p-3.5 rounded-xl bg-[#F6F1E7] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong className="uppercase">{req.type.replace('_', ' ')}</strong> •{' '}
                {formatMoney(req.amount, project.currency)} • Status: <strong>{req.status}</strong>
              </div>
              {req.status === 'Pending' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => void onDecideEarly(req.id, 'Approved')} className="px-3 py-1 rounded-lg bg-[#2F5233] text-[#FBF8F1] font-semibold cursor-pointer">
                    <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" /> Approve
                  </button>
                  <button type="button" onClick={() => void onDecideEarly(req.id, 'Rejected')} className="px-3 py-1 rounded-lg bg-[#F4E5DC] text-[#863A1F] font-semibold cursor-pointer">
                    <Clock className="w-3.5 h-3.5 inline mr-1" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
