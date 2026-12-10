import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Plus,
  RefreshCw,
  Copy,
  Check,
  Trash2,
  Search,
  Power,
  MessageCircle,
  Edit3,
} from 'lucide-react';
import { AdminBootstrapData, AdminClientCode } from '../types';
import { adminApi } from '../api';
import { AdminSelect, AdminCheckbox } from '../components/AdminControls';

export interface ClientCodesModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateOrionClientCode(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i += 1) {
    part1 += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    part2 += CODE_ALPHABET[bytes[i + 4] % CODE_ALPHABET.length];
  }
  return `ORN-${part1}-${part2}`;
}

export const ClientCodesModule: React.FC<ClientCodesModuleProps> = ({
  data,
  onUpdate,
  onNotify,
}) => {
  const clientCodes = data.clientCodes || [];

  // Mirror saved client codes locally so code login stays resilient without a backend DB
  useEffect(() => {
    try {
      localStorage.setItem('orion_client_codes_v1', JSON.stringify(clientCodes));
    } catch {
      // Ignore storage quota errors
    }
  }, [clientCodes]);

  const [search, setSearch] = useState('');
  const [createNewClient, setCreateNewClient] = useState(data.clients.length === 0);
  const [selectedClientId, setSelectedClientId] = useState(data.clients[0]?.id || '');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientCompany, setNewClientCompany] = useState('');

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [codeValue, setCodeValue] = useState(() => generateOrionClientCode());
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCodeVal, setEditingCodeVal] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3.5 py-2.5 text-sm text-[#2B231D] rounded-xl outline-none';

  const availableProjects = createNewClient
    ? data.projects
    : data.projects.filter((p) => !selectedClientId || p.clientId === selectedClientId);

  const handleSaveCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeValue.trim().toUpperCase().replace(/\s+/g, '');
    if (cleanCode.length < 4) {
      onNotify('error', 'Invalid Code', 'Client Code must be at least 4 characters.');
      return;
    }

    if (!createNewClient && !selectedClientId) {
      onNotify('error', 'Client Required', 'Please select an existing client or create a new client.');
      return;
    }

    if (createNewClient && !newClientName.trim()) {
      onNotify('error', 'Client Name Required', 'Please enter the client name.');
      return;
    }

    setSaving(true);
    try {
      const next = await adminApi.createClientCode({
        clientId: createNewClient ? '' : selectedClientId,
        newClient: createNewClient
          ? {
              name: newClientName.trim(),
              phone: newClientPhone.trim(),
              email: newClientEmail.trim(),
              company: newClientCompany.trim(),
            }
          : undefined,
        projectId: selectedProjectId,
        code: cleanCode,
        notes: notes.trim(),
        active: true,
      });
      onUpdate(next);
      onNotify(
        'success',
        'Client Code Saved',
        `Code ${cleanCode} is now active. Your client can log into the Client Dashboard immediately.`
      );
      setCodeValue(generateOrionClientCode());
      setNotes('');
      if (createNewClient) {
        setNewClientName('');
        setNewClientPhone('');
        setNewClientEmail('');
        setNewClientCompany('');
        setCreateNewClient(false);
        if (next.clients[0]) {
          setSelectedClientId(next.clients[0].id);
        }
      }
    } catch (err) {
      onNotify(
        'error',
        'Could Not Save Code',
        err instanceof Error ? err.message : 'Failed to save Client Code.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: AdminClientCode) => {
    try {
      const next = await adminApi.updateClientCode(item.id, { active: !item.active });
      onUpdate(next);
      onNotify(
        'info',
        item.active ? 'Client Code Paused' : 'Client Code Activated',
        item.active
          ? `${item.code} can no longer be used to access the Client Dashboard until reactivated.`
          : `${item.code} is active again for ${item.clientName}.`
      );
    } catch (err) {
      onNotify('error', 'Update Failed', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleSaveEditedCode = async (item: AdminClientCode) => {
    const clean = editingCodeVal.trim().toUpperCase().replace(/\s+/g, '');
    if (clean.length < 4) {
      onNotify('error', 'Invalid Code', 'Code must be at least 4 characters.');
      return;
    }
    try {
      const next = await adminApi.updateClientCode(item.id, { code: clean });
      onUpdate(next);
      setEditingId(null);
      setEditingCodeVal('');
      onNotify('success', 'Code Updated', `Updated code for ${item.clientName} to ${clean}.`);
    } catch (err) {
      onNotify('error', 'Update Failed', err instanceof Error ? err.message : 'Could not update code.');
    }
  };

  const handleDelete = async (item: AdminClientCode) => {
    if (!window.confirm(`Delete Client Code "${item.code}" for ${item.clientName}?`)) return;
    try {
      const next = await adminApi.deleteClientCode(item.id);
      onUpdate(next);
      onNotify('info', 'Client Code Deleted', `Removed code ${item.code}.`);
    } catch (err) {
      onNotify('error', 'Delete Failed', err instanceof Error ? err.message : 'Could not delete code.');
    }
  };

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      onNotify('success', 'Copied', label);
      setTimeout(() => {
        setCopiedId((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      onNotify('error', 'Copy Failed', 'Clipboard permission denied.');
    }
  };

  const filtered = clientCodes.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const project = data.projects.find((p) => p.id === item.projectId);
    return (
      item.code.toLowerCase().includes(q) ||
      item.clientName.toLowerCase().includes(q) ||
      item.clientEmail.toLowerCase().includes(q) ||
      item.clientPhone.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      (project && project.title.toLowerCase().includes(q))
    );
  });

  const activeCount = clientCodes.filter((c) => c.active).length;
  const pausedCount = clientCodes.length - activeCount;
  const usedCountTotal = clientCodes.filter((c) => c.usedCount > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Client Access Codes</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Save dedicated login codes for WhatsApp deal-confirmed clients so they can access their
            Client Dashboard directly.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Saved Codes', value: clientCodes.length, tone: 'text-[#2B231D]' },
          { label: 'Active Codes', value: activeCount, tone: 'text-[#2F5233]' },
          { label: 'Paused Codes', value: pausedCount, tone: 'text-[#8A5A12]' },
          { label: 'Used by Clients', value: usedCountTotal, tone: 'text-[#A64B2A]' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#8A7B6D] block">
              {stat.label}
            </span>
            <strong className={`font-serif text-2xl ${stat.tone}`}>{stat.value}</strong>
          </div>
        ))}
      </div>

      {/* Create & Save New Client Code Form */}
      <form
        onSubmit={handleSaveCode}
        className="journal-sheet rounded-2xl p-6 border-2 border-[#CBBFA9] space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#D8CCB8] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2F5233] text-[#FBF8F1] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#2B231D]">
                Create &amp; Save Client Code
              </h2>
              <p className="text-xs text-[#5E5146]">
                Once saved here, share the code on WhatsApp — the client can sign in immediately.
              </p>
            </div>
          </div>

          <AdminCheckbox
            checked={createNewClient}
            onChange={setCreateNewClient}
            label="Create New Client Profile Inline"
          />
        </div>

        {createNewClient ? (
          <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              placeholder="Client Full Name *"
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              className={inputClass}
            />
            <input
              placeholder="WhatsApp / Phone Number"
              value={newClientPhone}
              onChange={(e) => setNewClientPhone(e.target.value)}
              className={inputClass}
            />
            <input
              type="email"
              placeholder="Client Email (Optional)"
              value={newClientEmail}
              onChange={(e) => setNewClientEmail(e.target.value)}
              className={inputClass}
            />
            <input
              placeholder="Company / Brand (Optional)"
              value={newClientCompany}
              onChange={(e) => setNewClientCompany(e.target.value)}
              className={inputClass}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminSelect
              label="Select Client *"
              value={selectedClientId}
              onChange={(val) => {
                setSelectedClientId(val);
                setSelectedProjectId('');
              }}
              placeholder="Choose a client (or check Create New Client above)"
              options={data.clients.map((c) => ({
                value: c.id,
                label: c.name,
                hint: c.phone || c.email || c.company || undefined,
              }))}
            />

            <AdminSelect
              label="Link to Project (Optional)"
              value={selectedProjectId}
              onChange={setSelectedProjectId}
              placeholder="All projects for this client"
              options={[
                { value: '', label: 'All projects for this client' },
                ...availableProjects.map((p) => ({
                  value: p.id,
                  label: `${p.title} (${p.projectCode})`,
                  hint: p.status,
                })),
              ]}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
              Client Access Code *
            </span>
            <div className="flex gap-2">
              <input
                required
                minLength={4}
                maxLength={32}
                placeholder="e.g. ORN-8K4P-9X2M"
                value={codeValue}
                onChange={(e) => setCodeValue(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                className={`${inputClass} font-mono font-bold tracking-widest uppercase`}
              />
              <button
                type="button"
                onClick={() => setCodeValue(generateOrionClientCode())}
                className="px-3.5 py-2.5 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Generate</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
              Deal Note (Optional)
            </span>
            <input
              placeholder="e.g. WhatsApp deal finalized - ₹15,000"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2F5233] hover:bg-[#244027] text-[#FBF8F1] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save Client Code'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Search & Saved Codes Directory */}
      <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-[#2B231D]">
            Saved Client Codes ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search client, code, project…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] pl-10 pr-3 py-2 text-xs text-[#2B231D] rounded-xl outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#F6F1E7] border border-dashed border-[#CBBFA9] text-center space-y-1.5">
            <KeyRound className="w-6 h-6 text-[#8A7B6D] mx-auto" />
            <p className="font-serif font-bold text-base text-[#2B231D]">
              No Client Access Codes saved yet
            </p>
            <p className="text-xs text-[#5E5146]">
              Generate or type a code above and click Save Client Code to grant a client access to
              their dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const linkedProject = item.projectId
                ? data.projects.find((p) => p.id === item.projectId)
                : null;
              const isEditing = editingId === item.id;
              const whatsappInviteText = `Hi ${item.clientName}, your Orion Client Dashboard is ready! Visit https://orion.talanki.in/login?tab=client and enter your Client Access Code: ${item.code} to track your project live.`;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-colors ${
                    item.active
                      ? 'bg-[#FBF8F1] border-[#CBBFA9]'
                      : 'bg-[#F6F1E7]/75 border-[#D8CCB8] opacity-80'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Client & Deal Info */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-serif text-lg text-[#2B231D]">
                          {item.clientName}
                        </strong>
                        <span
                          className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase ${
                            item.active
                              ? 'bg-[#E5EFE6] text-[#2F5233] border border-[#2F5233]/25'
                              : 'bg-[#F4E5DC] text-[#863A1F] border border-[#A64B2A]/25'
                          }`}
                        >
                          {item.active ? 'Active' : 'Paused'}
                        </span>
                        {linkedProject && (
                          <span className="font-mono text-xs text-[#A64B2A] font-semibold">
                            • {linkedProject.title} ({linkedProject.projectCode})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#5E5146]">
                        {item.clientPhone && <span>Phone: {item.clientPhone}</span>}
                        {item.clientEmail && <span>Email: {item.clientEmail}</span>}
                        <span>Logins: {item.usedCount || 0}</span>
                        <span>
                          Last used:{' '}
                          {item.lastUsedAt
                            ? new Date(item.lastUsedAt).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'Not used yet'}
                        </span>
                      </div>

                      {item.notes && (
                        <p className="text-xs text-[#5E5146] font-editorial pt-0.5">
                          Note: {item.notes}
                        </p>
                      )}
                    </div>

                    {/* Code Slot & Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingCodeVal}
                            onChange={(e) =>
                              setEditingCodeVal(e.target.value.toUpperCase().replace(/\s+/g, ''))
                            }
                            className="w-40 bg-white border border-[#A64B2A] px-3 py-1.5 rounded-xl font-mono text-xs font-bold tracking-wider uppercase text-[#2B231D] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingCodeVal(generateOrionClientCode())}
                            className="p-2 rounded-xl bg-[#EDE5D5] text-[#2B231D] cursor-pointer"
                            aria-label="Generate new random code"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSaveEditedCode(item)}
                            className="px-3 py-1.5 rounded-xl bg-[#2F5233] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#EDE5D5] text-[#5E5146] text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="px-3.5 py-2 rounded-xl bg-[#F6F1E7] border border-[#CBBFA9] font-mono text-sm font-bold tracking-widest text-[#2B231D]">
                            {item.code}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              void copyText(
                                `code:${item.id}`,
                                item.code,
                                `Copied code ${item.code}`
                              )
                            }
                            className="px-3 py-2 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === `code:${item.id}` ? (
                              <Check className="w-3.5 h-3.5 text-[#2F5233]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>Copy Code</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void copyText(
                                `wa:${item.id}`,
                                whatsappInviteText,
                                `Copied WhatsApp login message for ${item.clientName}`
                              )
                            }
                            className="px-3 py-2 rounded-xl bg-[#E5EFE6] hover:bg-[#D5E6D7] text-xs font-semibold text-[#2F5233] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === `wa:${item.id}` ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <MessageCircle className="w-3.5 h-3.5" />
                            )}
                            <span>Copy for WhatsApp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditingCodeVal(item.code);
                            }}
                            className="p-2 rounded-xl bg-[#F6F1E7] hover:bg-[#EDE5D5] border border-[#D8CCB8] text-[#5E5146] cursor-pointer"
                            aria-label="Edit client code"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleToggleActive(item)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                              item.active
                                ? 'bg-[#F6EFE0] hover:bg-[#EDE1C7] text-[#8A5A12]'
                                : 'bg-[#E5EFE6] hover:bg-[#D5E6D7] text-[#2F5233]'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{item.active ? 'Pause' : 'Activate'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            className="p-2 rounded-xl bg-[#F4E5DC] hover:bg-[#EBD3C4] text-[#863A1F] cursor-pointer"
                            aria-label="Delete client code"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
