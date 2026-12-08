import React, { useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Eye,
  ArrowLeft,
  Globe,
  Clock,
  FolderKanban,
  CreditCard,
  MessageSquare,
  Receipt,
  Download,
} from 'lucide-react';
import { AdminBootstrapData, AdminClient, ClientStatus } from '../types';
import { adminApi, downloadCsv, formatMoney } from '../api';
import { AdminSelect } from '../components/AdminControls';

const CLIENT_STATUSES: ClientStatus[] = ['Lead', 'Active', 'Completed', 'Inactive'];

export interface ClientsModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({ data, onUpdate, onNotify }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ClientStatus>('All');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');
  const [status, setStatus] = useState<ClientStatus>('Active');
  const [notes, setNotes] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const selectedClient = selectedClientId
    ? data.clients.find((c) => c.id === selectedClientId) || null
    : null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await adminApi.createClient({
        name,
        email,
        phone,
        company,
        country,
        timezone,
        status,
        notes,
      });
      onUpdate(next);
      onNotify('success', 'Client Added', `${name} added to Client Management.`);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setNotes('');
      setShowForm(false);
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not add client.');
    }
  };

  const handleDelete = async (client: AdminClient) => {
    if (!window.confirm(`Delete client "${client.name}"?`)) return;
    try {
      const next = await adminApi.deleteClient(client.id);
      onUpdate(next);
      if (selectedClientId === client.id) setSelectedClientId(null);
      onNotify('info', 'Client Removed', `${client.name} deleted.`);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Could not delete client.');
    }
  };

  const handleStatusUpdate = async (client: AdminClient, nextStatus: ClientStatus) => {
    try {
      const next = await adminApi.updateClient(client.id, { status: nextStatus });
      onUpdate(next);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  // ── PART 4: UNIFIED CLIENT PROFILE VIEW ──
  if (selectedClient) {
    const clientProjects = data.projects.filter((p) => p.clientId === selectedClient.id);
    const clientLedgers = data.projectLedgers.filter((l) => l.clientId === selectedClient.id);
    const clientPayments = data.payments.filter((p) => p.clientId === selectedClient.id);
    const projectIds = new Set(clientProjects.map((p) => p.id));
    const clientExpenses = data.expenses.filter((e) => e.projectId && projectIds.has(e.projectId));
    const clientLeads = data.leads.filter(
      (l) =>
        (selectedClient.email && l.email.toLowerCase() === selectedClient.email.toLowerCase()) ||
        l.name.toLowerCase() === selectedClient.name.toLowerCase()
    );
    const clientMessages = data.messages.filter((m) => m.clientId === selectedClient.id);

    const totalPaid = clientLedgers.reduce((s, l) => s + l.netCollected, 0);
    const totalOutstanding = clientLedgers.reduce((s, l) => s + l.outstandingBalance, 0);
    const totalExpenses = clientExpenses.reduce((s, e) => s + e.amount, 0);

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedClientId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Clients</span>
        </button>

        <div className="journal-sheet rounded-2xl p-6 border-2 border-[#CBBFA9] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#A64B2A] font-bold">
                Unified Client Profile
              </span>
              <h1 className="font-serif text-3xl font-bold text-[#2B231D]">{selectedClient.name}</h1>
              <p className="font-mono text-xs text-[#5E5146] mt-1">
                {selectedClient.company ? `${selectedClient.company} • ` : ''}
                {selectedClient.email || 'No email'} • {selectedClient.phone || 'No phone'}
              </p>
              <p className="font-mono text-xs text-[#8A7B6D] mt-1 inline-flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> {selectedClient.country}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {selectedClient.timezone}
                </span>
              </p>
            </div>
            <div className="w-40">
              <AdminSelect
                size="sm"
                ariaLabel="Client status"
                value={selectedClient.status}
                onChange={(v) => void handleStatusUpdate(selectedClient, v as ClientStatus)}
                options={CLIENT_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            </div>
          </div>

          {selectedClient.notes && (
            <p className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] text-xs text-[#5E5146]">
              <strong>Internal Notes:</strong> {selectedClient.notes}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-[#E5EFE6] border border-[#2F5233]/25">
              <span className="font-mono text-[10px] uppercase text-[#2F5233] block">Verified Paid</span>
              <span className="font-serif text-xl font-bold text-[#2B231D]">
                {formatMoney(totalPaid, data.summary.currency)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F4E5DC] border border-[#A64B2A]/25">
              <span className="font-mono text-[10px] uppercase text-[#863A1F] block">Outstanding</span>
              <span className="font-serif text-xl font-bold text-[#2B231D]">
                {formatMoney(totalOutstanding, data.summary.currency)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8]">
              <span className="font-mono text-[10px] uppercase text-[#5E5146] block">Projects</span>
              <span className="font-serif text-xl font-bold text-[#2B231D]">{clientProjects.length}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8]">
              <span className="font-mono text-[10px] uppercase text-[#5E5146] block">Project Expenses</span>
              <span className="font-serif text-xl font-bold text-[#2B231D]">
                {formatMoney(totalExpenses, data.summary.currency)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Projects & Quotations */}
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#A64B2A]" />
              <span>Projects &amp; Quotations ({clientProjects.length})</span>
            </h2>
            {clientLedgers.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No projects assigned to this client yet.</p>
            ) : (
              clientLedgers.map((l) => (
                <div key={l.projectId} className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-[#2B231D]">
                    <span>{l.projectTitle}</span>
                    <span>{l.status}</span>
                  </div>
                  <p className="font-mono text-[#5E5146]">
                    Quoted: {formatMoney(l.invoicedTotal, l.currency)} • Paid: {formatMoney(l.netCollected, l.currency)} • Due: {formatMoney(l.outstandingBalance, l.currency)}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Payment History */}
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#2F5233]" />
              <span>Payment History ({clientPayments.length})</span>
            </h2>
            {clientPayments.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No payments recorded for this client yet.</p>
            ) : (
              clientPayments.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#2B231D]">
                      {formatMoney(p.amount, p.currency)} ({p.method})
                    </p>
                    <p className="font-mono text-[11px] text-[#5E5146]">{p.transactionId} • {p.date}</p>
                  </div>
                  <span className="font-mono font-bold text-[#2F5233]">{p.status}</span>
                </div>
              ))
            )}
          </div>

          {/* Conversations & Enquiries */}
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#A64B2A]" />
              <span>Conversations ({clientMessages.length}) &amp; Enquiries ({clientLeads.length})</span>
            </h2>
            {clientMessages.length === 0 && clientLeads.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No messages or enquiries linked yet.</p>
            ) : (
              <div className="space-y-2">
                {clientMessages.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] text-xs">
                    <span className="font-mono font-bold text-[#A64B2A]">{m.channel}</span>
                    {m.subject && <span className="font-semibold text-[#2B231D]"> • {m.subject}</span>}
                    <p className="text-[#5E5146] mt-1">{m.body}</p>
                  </div>
                ))}
                {clientLeads.map((l) => (
                  <div key={l.id} className="p-3 rounded-xl bg-[#EDE5D5]/60 text-xs">
                    <span className="font-mono font-bold text-[#2B231D]">Enquiry ({l.stage})</span>
                    <p className="text-[#5E5146] mt-0.5">{l.requirements || l.serviceInterested}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Project Expenses */}
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#863A1F]" />
              <span>Linked Project Expenses ({clientExpenses.length})</span>
            </h2>
            {clientExpenses.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No operational expenses linked to this client&apos;s projects.</p>
            ) : (
              clientExpenses.map((e) => (
                <div key={e.id} className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#2B231D]">{e.category}</p>
                    <p className="font-mono text-[11px] text-[#5E5146]">{e.vendor || 'Vendor'} • {e.date}</p>
                  </div>
                  <span className="font-mono font-bold text-[#863A1F]">{formatMoney(e.amount, e.currency)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── CLIENT DIRECTORY LIST ──
  const filtered = data.clients.filter((c) => {
    if (statusFilter !== 'All' && c.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Client Management</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Open any client to view their Unified Profile (enquiries, projects, payments, expenses &amp; conversations).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'orion-clients.csv',
                ['Name', 'Company', 'Email', 'Phone', 'Country', 'Timezone', 'Status', 'Created'],
                filtered.map((c) => [c.name, c.company, c.email, c.phone, c.country, c.timezone, c.status, c.createdAt])
              )
            }
            className="btn-workshop-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'Close' : 'Add Client'}</span>
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#2B231D]">Add New Client</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Client Name *" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
            <input type="email" placeholder="Email (used for Client Portal login)" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            <input placeholder="Phone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            <input placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
            <input placeholder="Timezone (e.g. IST, GMT, EST)" value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputClass} />
            <AdminSelect
              value={status}
              onChange={(v) => setStatus(v as ClientStatus)}
              options={CLIENT_STATUSES.map((s) => ({ value: s, label: s }))}
              ariaLabel="New client status"
            />
          </div>
          <textarea rows={2} placeholder="Internal notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
            Save Client
          </button>
        </form>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...CLIENT_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                  : 'bg-[#FBF8F1] text-[#5E5146] border-[#D8CCB8]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No clients yet</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Add your first client or convert a lead from Leads &amp; Enquiries.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((client) => {
            const pCount = data.projects.filter((p) => p.clientId === client.id).length;
            return (
              <div key={client.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#2B231D]">{client.name}</h3>
                    <p className="font-mono text-xs text-[#5E5146]">
                      {client.company || 'Individual'} • {client.country}
                    </p>
                    <p className="font-mono text-xs text-[#8A7B6D] mt-0.5">{client.email || client.phone}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5D5] font-mono text-[10px] font-bold text-[#2B231D]">
                    {client.status}
                  </span>
                </div>

                <div className="pt-3 border-t border-dashed border-[#D8CCB8] flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#5E5146]">{pCount} project(s)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedClientId(client.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Unified Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(client)}
                      className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                      aria-label="Delete client"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
