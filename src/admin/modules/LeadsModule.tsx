import React, { useState } from 'react';
import {
  Plus,
  Search,
  UserCheck,
  Trash2,
  MessageCircle,
  Bell,
  Download,
} from 'lucide-react';
import { AdminBootstrapData, AdminLead, LeadStage } from '../types';
import { adminApi, downloadCsv } from '../api';
import { AdminSelect } from '../components/AdminControls';

const STAGES: LeadStage[] = [
  'New',
  'Contacted',
  'Interested',
  'Meeting',
  'Quotation Sent',
  'Converted',
  'Lost',
];

const SOURCES = ['Website', 'Instagram', 'Email', 'Referral', 'WhatsApp'];

export interface LeadsModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const LeadsModule: React.FC<LeadsModuleProps> = ({ data, onUpdate, onNotify }) => {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | LeadStage>('All');
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [serviceInterested, setServiceInterested] = useState('Business Website');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [source, setSource] = useState('Website');
  const [followUpDate, setFollowUpDate] = useState('');
  const [requirements, setRequirements] = useState('');
  const [notes, setNotes] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const filtered = data.leads.filter((lead) => {
    if (stageFilter !== 'All' && lead.stage !== stageFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      lead.name.toLowerCase().includes(q) ||
      lead.business.toLowerCase().includes(q) ||
      lead.email.toLowerCase().includes(q) ||
      lead.country.toLowerCase().includes(q) ||
      lead.serviceInterested.toLowerCase().includes(q)
    );
  });

  const dueFollowUps = data.leads.filter(
    (l) => l.followUpDate && l.followUpDate <= today && l.stage !== 'Converted' && l.stage !== 'Lost'
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const next = await adminApi.createLead({
        name,
        business,
        email,
        phone,
        country,
        serviceInterested,
        estimatedBudget,
        source,
        followUpDate,
        requirements,
        notes,
      });
      onUpdate(next);
      onNotify('success', 'Lead Added', `${name} added to Leads & Enquiries.`);
      setName('');
      setBusiness('');
      setEmail('');
      setPhone('');
      setEstimatedBudget('');
      setFollowUpDate('');
      setRequirements('');
      setNotes('');
      setShowForm(false);
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not add lead.');
    } finally {
      setBusy(false);
    }
  };

  const handleStageChange = async (lead: AdminLead, stage: LeadStage) => {
    try {
      const next = await adminApi.updateLead(lead.id, { stage });
      onUpdate(next);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Could not update stage.');
    }
  };

  const handleConvert = async (lead: AdminLead) => {
    if (!window.confirm(`Convert "${lead.name}" into an active Client record?`)) return;
    try {
      const next = await adminApi.convertLead(lead.id);
      onUpdate(next);
      onNotify('success', 'Converted to Client', `${lead.name} is now in Client Management.`);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Could not convert lead.');
    }
  };

  const handleDelete = async (lead: AdminLead) => {
    if (!window.confirm(`Delete lead "${lead.name}"?`)) return;
    try {
      const next = await adminApi.deleteLead(lead.id);
      onUpdate(next);
      onNotify('info', 'Lead Deleted', `${lead.name} removed.`);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExport = () => {
    downloadCsv(
      'orion-leads.csv',
      ['Name', 'Business', 'Email', 'Phone', 'Country', 'Service', 'Budget', 'Source', 'Stage', 'Follow-Up', 'Created'],
      filtered.map((l) => [
        l.name,
        l.business,
        l.email,
        l.phone,
        l.country,
        l.serviceInterested,
        l.estimatedBudget,
        l.source,
        l.stage,
        l.followUpDate,
        l.createdAt,
      ])
    );
  };

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Leads &amp; Enquiries</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Pipeline: New → Contacted → Interested → Meeting → Quotation Sent → Converted → Lost
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="btn-workshop-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'Close' : 'Add Lead'}</span>
          </button>
        </div>
      </div>

      {/* Follow-Up Reminder Banner */}
      {dueFollowUps.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#F4E5DC] border border-[#A64B2A]/40 flex items-start gap-3">
          <Bell className="w-5 h-5 text-[#A64B2A] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[#2B231D]">
            <strong className="text-[#863A1F]">
              {dueFollowUps.length} Follow-Up Reminder{dueFollowUps.length > 1 ? 's' : ''} Due:
            </strong>{' '}
            {dueFollowUps.map((l) => `${l.name} (${l.followUpDate})`).join(', ')}
          </div>
        </div>
      )}

      {/* Add Lead Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4"
        >
          <h2 className="font-serif text-lg font-bold text-[#2B231D]">New Lead / Prospect</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            <input placeholder="Business / Company" value={business} onChange={(e) => setBusiness(e.target.value)} className={inputClass} />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            <input placeholder="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            <input placeholder="Country (e.g. India, UK, USA)" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
            <input placeholder="Service Interested In" value={serviceInterested} onChange={(e) => setServiceInterested(e.target.value)} className={inputClass} />
            <input placeholder="Estimated Budget (e.g. ₹15,000 / $1,200)" value={estimatedBudget} onChange={(e) => setEstimatedBudget(e.target.value)} className={inputClass} />
            <AdminSelect
              value={source}
              onChange={setSource}
              options={SOURCES.map((s) => ({ value: s, label: s }))}
              ariaLabel="Lead source"
            />
            <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className={inputClass} title="Follow-up reminder date" />
          </div>
          <textarea rows={2} placeholder="Project requirements..." value={requirements} onChange={(e) => setRequirements(e.target.value)} className={inputClass} />
          <input placeholder="Internal notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
          <button type="submit" disabled={busy} className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
            {busy ? 'Saving…' : 'Save Lead'}
          </button>
        </form>
      )}

      {/* Search & Pipeline Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, company, country, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...STAGES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                stageFilter === st
                  ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                  : 'bg-[#FBF8F1] text-[#5E5146] border-[#D8CCB8]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads List */}
      {filtered.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No leads match your filter</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Add prospects manually or wait for website enquiries to arrive automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const digits = lead.phone.replace(/[^\d]/g, '');
            const isDue = lead.followUpDate && lead.followUpDate <= today && lead.stage !== 'Converted' && lead.stage !== 'Lost';
            return (
              <div key={lead.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-[#2B231D]">{lead.name}</h3>
                      {lead.business && (
                        <span className="font-mono text-xs text-[#8A7B6D]">• {lead.business}</span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono text-[10px] font-bold text-[#5E5146]">
                        {lead.source}
                      </span>
                      {isDue && (
                        <span className="px-2 py-0.5 rounded bg-[#F4E5DC] font-mono text-[10px] font-bold text-[#863A1F]">
                          Follow-Up Due: {lead.followUpDate}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-[#5E5146] mt-1">
                      {lead.country} • {lead.serviceInterested}
                      {lead.estimatedBudget ? ` • Budget: ${lead.estimatedBudget}` : ''}
                      {lead.email ? ` • ${lead.email}` : ''}
                      {lead.phone ? ` • ${lead.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-40">
                      <AdminSelect
                        size="sm"
                        ariaLabel="Lead pipeline stage"
                        value={lead.stage}
                        onChange={(v) => void handleStageChange(lead, v as LeadStage)}
                        options={STAGES.map((st) => ({ value: st, label: st }))}
                      />
                    </div>
                    {lead.stage !== 'Converted' && (
                      <button
                        type="button"
                        onClick={() => void handleConvert(lead)}
                        className="px-3 py-1.5 rounded-lg bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Convert</span>
                      </button>
                    )}
                    {digits && (
                      <a
                        href={`https://wa.me/${digits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-[#E5EFE6] text-[#2F5233]"
                        title="Message on WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDelete(lead)}
                      className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                      aria-label="Delete lead"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {(lead.requirements || lead.notes) && (
                  <div className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] text-xs text-[#5E5146] space-y-1">
                    {lead.requirements && <p>{lead.requirements}</p>}
                    {lead.notes && <p className="font-mono text-[11px] text-[#8A7B6D]">Note: {lead.notes}</p>}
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
