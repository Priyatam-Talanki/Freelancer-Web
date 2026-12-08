import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckSquare,
  Square,
  ExternalLink,
  Upload,
  Flag,
} from 'lucide-react';
import { AdminBootstrapData, AdminProject, ProjectStatus } from '../types';
import { adminApi, formatMoney, readFileAsDataUrl } from '../api';
import { AdminSelect } from '../components/AdminControls';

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

export interface ProjectsModuleProps {
  mode: 'projects' | 'tasks';
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ProjectsModule: React.FC<ProjectsModuleProps> = ({
  mode,
  data,
  onUpdate,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState('');
  const [category, setCategory] = useState('Business Website');
  const [quotationAmount, setQuotationAmount] = useState('');
  const [currency, setCurrency] = useState(data.summary.currency || 'INR');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [deliveryDate, setDeliveryDate] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Quotation');
  const [description, setDescription] = useState('');

  // Quick add task / milestone / delivery link
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const clientMap = new Map(data.clients.map((c) => [c.id, c.name]));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await adminApi.createProject({
        title,
        clientId,
        category,
        quotationAmount: Number(quotationAmount) || 0,
        currency,
        startDate,
        deliveryDate,
        status,
        description,
      });
      onUpdate(next);
      onNotify('success', 'Project Created', `"${title}" added to Project Management.`);
      setTitle('');
      setQuotationAmount('');
      setDeliveryDate('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not create project.');
    }
  };

  const patchProject = async (project: AdminProject, patch: Record<string, unknown>) => {
    try {
      const next = await adminApi.updateProject(project.id, patch);
      onUpdate(next);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (project: AdminProject) => {
    if (!window.confirm(`Delete project "${project.title}"?`)) return;
    try {
      const next = await adminApi.deleteProject(project.id);
      onUpdate(next);
      onNotify('info', 'Project Deleted', `"${project.title}" removed.`);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleUploadDoc = async (project: AdminProject, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const nextDocs = [
        ...project.documents,
        { id: `doc_${Date.now()}`, name: file.name, dataUrl, uploadedAt: new Date().toISOString() },
      ];
      await patchProject(project, { documents: nextDocs });
      onNotify('success', 'Document Attached', `${file.name} uploaded to ${project.title}.`);
    } catch {
      onNotify('error', 'Upload Failed', 'Could not attach document.');
    }
  };

  // ── CROSS-PROJECT TASKS & MILESTONES VIEW ──
  if (mode === 'tasks') {
    const allTasks = data.projects.flatMap((p) =>
      p.tasks.map((t) => ({ task: t, project: p }))
    );
    const allMilestones = data.projects.flatMap((p) =>
      p.milestones.map((m) => ({ milestone: m, project: p }))
    );

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Tasks &amp; Milestones</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Track every deliverable across all active Orion projects.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Project Tasks ({allTasks.length})</h2>
            {allTasks.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">Open any project in Projects to add tasks.</p>
            ) : (
              allTasks.map(({ task, project }) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    const updated = project.tasks.map((t) =>
                      t.id === task.id ? { ...t, done: !t.done } : t
                    );
                    void patchProject(project, { tasks: updated });
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-xs">
                    {task.done ? (
                      <CheckSquare className="w-4 h-4 text-[#2F5233]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#A64B2A]" />
                    )}
                    <span className={task.done ? 'line-through text-[#8A7B6D]' : 'text-[#2B231D] font-medium'}>
                      {task.title}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-[#8A7B6D]">{project.title}</span>
                </button>
              ))
            )}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Milestones ({allMilestones.length})</h2>
            {allMilestones.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">Open any project in Projects to add milestones.</p>
            ) : (
              allMilestones.map(({ milestone, project }) => (
                <button
                  key={milestone.id}
                  type="button"
                  onClick={() => {
                    const updated = project.milestones.map((m) =>
                      m.id === milestone.id ? { ...m, completed: !m.completed } : m
                    );
                    void patchProject(project, { milestones: updated });
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-xs">
                    <Flag className={`w-4 h-4 ${milestone.completed ? 'text-[#2F5233]' : 'text-[#A64B2A]'}`} />
                    <span className={milestone.completed ? 'line-through text-[#8A7B6D]' : 'text-[#2B231D] font-medium'}>
                      {milestone.title}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-[#8A7B6D]">{project.title}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── PROJECTS MANAGEMENT VIEW ──
  const filtered =
    statusFilter === 'All'
      ? data.projects
      : data.projects.filter((p) => p.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Project Management</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Manage quotations, statuses, milestones, tasks, delivery links, and client files.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close' : 'New Project'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#2B231D]">Create Project</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Project Title *" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            <AdminSelect
              value={clientId}
              onChange={setClientId}
              ariaLabel="Assign client"
              options={[
                { value: '', label: 'Assign Client (Optional)' },
                ...data.clients.map((c) => ({
                  value: c.id,
                  label: c.name,
                  hint: c.company || c.email,
                })),
              ]}
            />
            <input placeholder="Category (e.g. E-Commerce, 3D Web)" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
            <input type="number" min="0" step="0.01" placeholder="Original Quotation Amount" value={quotationAmount} onChange={(e) => setQuotationAmount(e.target.value)} className={inputClass} />
            <AdminSelect
              value={currency}
              onChange={setCurrency}
              ariaLabel="Project currency"
              options={[
                { value: 'INR', label: 'INR (₹)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
              ]}
            />
            <AdminSelect
              value={status}
              onChange={(v) => setStatus(v as ProjectStatus)}
              ariaLabel="Project status"
              options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
            />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} title="Start Date" />
            <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className={inputClass} title="Target Delivery Date" />
          </div>
          <textarea rows={2} placeholder="Project description & scope..." value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
            Create Project
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(['All', ...PROJECT_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
              statusFilter === st
                ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                : 'bg-[#FBF8F1] text-[#5E5146] border-[#D8CCB8]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No projects yet</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Create your first project to track milestones, tasks, and its dedicated financial ledger.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((project) => {
            const expanded = expandedId === project.id;
            const ledger = data.projectLedgers.find((l) => l.projectId === project.id);
            return (
              <div key={project.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-bold text-[#2B231D]">{project.title}</h3>
                      <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono text-[10px] font-bold text-[#5E5146]">
                        {project.category}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-[#5E5146] mt-1">
                      Client: {clientMap.get(project.clientId) || 'Unassigned'} • Quote:{' '}
                      {formatMoney(project.quotationAmount, project.currency)}
                      {ledger ? ` • Paid: ${formatMoney(ledger.netCollected, ledger.currency)}` : ''}
                      {project.deliveryDate ? ` • Due: ${project.deliveryDate}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-40">
                      <AdminSelect
                        size="sm"
                        ariaLabel="Project status"
                        value={project.status}
                        onChange={(v) => void patchProject(project, { status: v })}
                        options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : project.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                    >
                      {expanded ? 'Hide Details' : 'Manage'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(project)}
                      className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[#5E5146]">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={project.progress}
                    onChange={(e) => void patchProject(project, { progress: Number(e.target.value) })}
                    className="w-full accent-[#A64B2A] cursor-pointer"
                  />
                </div>

                {expanded && (
                  <div className="pt-4 border-t border-dashed border-[#D8CCB8] grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Tasks */}
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs font-bold uppercase text-[#5E5146]">Tasks</h4>
                      <div className="flex gap-2">
                        <input
                          placeholder="Add task..."
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newTaskTitle.trim()) return;
                            const tasks = [
                              ...project.tasks,
                              { id: `tsk_${Date.now()}`, title: newTaskTitle.trim(), dueDate: '', done: false },
                            ];
                            setNewTaskTitle('');
                            void patchProject(project, { tasks });
                          }}
                          className="px-3 py-2 rounded-xl bg-[#A64B2A] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {project.tasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            void patchProject(project, {
                              tasks: project.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)),
                            })
                          }
                          className="w-full text-left flex items-center gap-2 text-xs py-1 cursor-pointer"
                        >
                          {t.done ? <CheckSquare className="w-4 h-4 text-[#2F5233]" /> : <Square className="w-4 h-4 text-[#A64B2A]" />}
                          <span className={t.done ? 'line-through text-[#8A7B6D]' : 'text-[#2B231D]'}>{t.title}</span>
                        </button>
                      ))}
                    </div>

                    {/* Milestones */}
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs font-bold uppercase text-[#5E5146]">Milestones</h4>
                      <div className="flex gap-2">
                        <input
                          placeholder="Add milestone..."
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newMilestoneTitle.trim()) return;
                            const milestones = [
                              ...project.milestones,
                              { id: `ms_${Date.now()}`, title: newMilestoneTitle.trim(), dueDate: '', completed: false },
                            ];
                            setNewMilestoneTitle('');
                            void patchProject(project, { milestones });
                          }}
                          className="px-3 py-2 rounded-xl bg-[#2F5233] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {project.milestones.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            void patchProject(project, {
                              milestones: project.milestones.map((x) =>
                                x.id === m.id ? { ...x, completed: !x.completed } : x
                              ),
                            })
                          }
                          className="w-full text-left flex items-center gap-2 text-xs py-1 cursor-pointer"
                        >
                          <Flag className={`w-3.5 h-3.5 ${m.completed ? 'text-[#2F5233]' : 'text-[#A64B2A]'}`} />
                          <span className={m.completed ? 'line-through text-[#8A7B6D]' : 'text-[#2B231D]'}>{m.title}</span>
                        </button>
                      ))}
                    </div>

                    {/* Delivery Links */}
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs font-bold uppercase text-[#5E5146]">Delivery Links</h4>
                      <div className="flex gap-2">
                        <input placeholder="Label (e.g. Staging)" value={newLinkLabel} onChange={(e) => setNewLinkLabel(e.target.value)} className={inputClass} />
                        <input placeholder="https://..." value={newLinkUrl} onChange={(e) => setNewLinkUrl(e.target.value)} className={inputClass} />
                        <button
                          type="button"
                          onClick={() => {
                            const cleaned = newLinkUrl.trim();
                            if (!/^https?:\/\//i.test(cleaned)) {
                              onNotify('error', 'Invalid URL', 'Delivery links must start with https:// or http://');
                              return;
                            }
                            const deliveryLinks = [
                              ...project.deliveryLinks,
                              { label: newLinkLabel.trim() || 'Link', url: cleaned },
                            ];
                            setNewLinkLabel('');
                            setNewLinkUrl('');
                            void patchProject(project, { deliveryLinks });
                          }}
                          className="px-3 py-2 rounded-xl bg-[#2B231D] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {project.deliveryLinks.map((lnk, i) => (
                        <a
                          key={`${lnk.url}-${i}`}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#A64B2A] hover:underline mr-3"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{lnk.label}</span>
                        </a>
                      ))}
                    </div>

                    {/* Document Uploads */}
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs font-bold uppercase text-[#5E5146]">Files &amp; Documents</h4>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Attach Document / Proposal</span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => void handleUploadDoc(project, e.target.files?.[0])}
                        />
                      </label>
                      <div className="space-y-1">
                        {project.documents.map((doc) => (
                          <div key={doc.id} className="text-xs font-mono text-[#5E5146] flex items-center justify-between">
                            <span>{doc.name}</span>
                            {doc.dataUrl && (
                              <a href={doc.dataUrl} download={doc.name} className="text-[#A64B2A] hover:underline">
                                Download
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
