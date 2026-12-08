import React, { useState, useEffect } from 'react';
import { Save, ShieldCheck, Plus, Trash2, KeyRound } from 'lucide-react';
import { AdminBootstrapData, TeamMember } from '../types';
import { adminApi } from '../api';
import { AdminCheckbox, AdminSelect } from '../components/AdminControls';

export interface SettingsModuleProps {
  view:
    | 'settings-business'
    | 'settings-team'
    | 'settings-integrations'
    | 'settings-notifications'
    | 'settings-security';
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  view,
  data,
  onUpdate,
  onNotify,
}) => {
  const [settings, setSettings] = useState(data.settings);
  useEffect(() => setSettings(data.settings), [data.settings]);

  // Team member form
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<TeamMember['role']>('Developer');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const saveSettings = async (patch: Record<string, unknown>, label = 'Settings Saved') => {
    try {
      const next = await adminApi.updateSettings(patch);
      onUpdate(next);
      onNotify('success', label, 'Updated in backend database.');
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  if (view === 'settings-business') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Business Profile &amp; Tax</h1>
        <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Studio Name</label>
              <input value={settings.studioName} onChange={(e) => setSettings({ ...settings, studioName: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Invoice Prefix</label>
              <input value={settings.invoicePrefix} onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Business Address</label>
              <input value={settings.businessAddress} onChange={(e) => setSettings({ ...settings, businessAddress: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Contact Phone</label>
              <input value={settings.contactPhone} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} className={inputClass} />
            </div>
            <AdminSelect
              label="Default Currency"
              value={settings.defaultCurrency}
              onChange={(v) => setSettings({ ...settings, defaultCurrency: v })}
              options={[
                { value: 'INR', label: 'INR (₹)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
              ]}
            />
            <div>
              <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Tax Rate (%)</label>
              <input type="number" min="0" max="50" step="0.5" value={settings.taxRatePercent} onChange={(e) => setSettings({ ...settings, taxRatePercent: Number(e.target.value) })} className={inputClass} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => void saveSettings(settings as unknown as Record<string, unknown>)}
            className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> <span>Save Business Profile</span>
          </button>
        </div>
      </div>
    );
  }

  if (view === 'settings-team') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Team &amp; Permissions</h1>
        <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input placeholder="Staff Name" value={memberName} onChange={(e) => setMemberName(e.target.value)} className={inputClass} />
            <input type="email" placeholder="Staff Email" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} className={inputClass} />
            <AdminSelect
              value={memberRole}
              onChange={(v) => setMemberRole(v as TeamMember['role'])}
              ariaLabel="Staff role"
              options={[
                { value: 'Owner', label: 'Owner (Full Access)' },
                { value: 'Developer', label: 'Developer' },
                { value: 'Designer', label: 'Designer' },
                { value: 'Accountant', label: 'Accountant' },
              ]}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!memberName.trim() || !memberEmail.trim()) return;
              const nextTeam: TeamMember[] = [
                ...settings.teamMembers,
                { id: `tm_${Date.now()}`, name: memberName.trim(), email: memberEmail.trim(), role: memberRole, active: true },
              ];
              setMemberName('');
              setMemberEmail('');
              void saveSettings({ teamMembers: nextTeam }, 'Team Member Added');
            }}
            className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> <span>Add Staff Member</span>
          </button>

          <div className="space-y-2 pt-2">
            {settings.teamMembers.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[#F6F1E7] flex items-center justify-between text-xs">
                <div>
                  <strong className="text-[#2B231D]">{m.name}</strong> ({m.role}) — <span className="font-mono text-[#5E5146]">{m.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void saveSettings({ teamMembers: settings.teamMembers.filter((x) => x.id !== m.id) }, 'Removed')}
                  className="text-[#863A1F] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'settings-integrations') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Integrations</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Manual payments work standalone with zero gateway credentials. Connect Razorpay, Cashfree, or Gmail anytime later.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Payment Gateway (Future-Ready)', desc: 'Manual UPI/Bank recording active. Razorpay / Cashfree adapter ready when needed.', status: 'Manual Primary' },
            { title: 'Email Provider (Gmail Sync)', desc: 'Connect Gmail OAuth later to synchronize client threads automatically.', status: 'Ready' },
            { title: 'File & Receipt Storage', desc: 'Local database attachment storage active. S3 / Cloudflare R2 compatible.', status: 'Local Active' },
            { title: 'Analytics Engine', desc: 'Built-in server-side business, client & project analytics running.', status: 'Active' },
          ].map((item) => (
            <div key={item.title} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-base text-[#2B231D]">{item.title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#E5EFE6] font-mono text-[10px] font-bold text-[#2F5233]">
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-[#5E5146]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'settings-notifications') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Notifications</h1>
        <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminCheckbox
              checked={settings.notifications.newLeadAlert}
              onChange={(checked) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, newLeadAlert: checked },
                })
              }
              label="New Lead / Enquiry Alerts"
              description="Notify whenever a prospect submits a website brief"
            />
            <AdminCheckbox
              checked={settings.notifications.paymentProofAlert}
              onChange={(checked) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, paymentProofAlert: checked },
                })
              }
              label="Client Payment Proof Alerts"
              description="Notify when a client uploads manual UPI/Bank proof"
            />
          </div>
          <button
            type="button"
            onClick={() => void saveSettings({ notifications: settings.notifications })}
            className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Save Notification Preferences
          </button>
        </div>
      </div>
    );
  }

  // ── SECURITY & AUDIT LOGS ──
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Security &amp; Audit Logs</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Password Management */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await adminApi.changePassword(currentPassword, newPassword);
              onNotify('success', 'Password Updated', 'Admin password updated securely with scrypt.');
              setCurrentPassword('');
              setNewPassword('');
            } catch (err) {
              onNotify('error', 'Failed', err instanceof Error ? err.message : 'Password update failed.');
            }
          }}
          className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3"
        >
          <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#A64B2A]" /> <span>Change Admin Password</span>
          </h2>
          <input type="password" required placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} />
          <input type="password" required minLength={8} placeholder="New Password (8+ characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} />
          <button type="submit" className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            Update Password
          </button>
        </form>

        {/* Login History */}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2F5233]" /> <span>Recent Login Attempts</span>
          </h2>
          <div data-lenis-prevent className="max-h-52 overflow-y-auto overscroll-contain divide-y divide-dashed divide-[#D8CCB8]">
            {data.loginHistory.map((h) => (
              <div key={h.id} className="py-2 text-xs flex items-center justify-between gap-2">
                <div>
                  <span className={h.success ? 'text-[#2F5233] font-bold' : 'text-[#863A1F] font-bold'}>
                    {h.success ? 'SUCCESS' : 'FAILED'}
                  </span>{' '}
                  • <span className="font-mono">{h.email}</span> ({h.ip})
                </div>
                <span className="font-mono text-[10px] text-[#8A7B6D]">
                  {new Date(h.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#2B231D]">Immutable Audit Trail ({data.auditLogs.length})</h2>
        <div data-lenis-prevent className="max-h-72 overflow-y-auto overscroll-contain divide-y divide-dashed divide-[#D8CCB8]">
          {data.auditLogs.map((log) => (
            <div key={log.id} className="py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="font-mono font-bold text-[#A64B2A]">{log.action}</span>{' '}
                <span className="font-mono text-[#8A7B6D]">[{log.entity}]</span>{' '}
                <span className="text-[#2B231D]">{log.details}</span>{' '}
                <span className="font-mono text-[10px] text-[#8A7B6D]">by {log.actor}</span>
              </div>
              <span className="font-mono text-[10px] text-[#8A7B6D]">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
