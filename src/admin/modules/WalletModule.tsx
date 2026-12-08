import React, { useState } from 'react';
import { Wallet, Plus, ArrowDownLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { AdminBootstrapData } from '../types';
import { adminApi, formatMoney } from '../api';
import { AdminSelect } from '../components/AdminControls';

export interface WalletModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const WalletModule: React.FC<WalletModuleProps> = ({ data, onUpdate, onNotify }) => {
  const [type, setType] = useState<'credit' | 'debit'>('credit');
  const [category, setCategory] = useState('Client Advance Allocation');
  const [projectId, setProjectId] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const cur = data.summary.currency || 'INR';
  const projectMap = new Map(data.projects.map((p) => [p.id, p.title]));
  const verifiedPayments = data.payments.filter((p) => p.status === 'Verified');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await adminApi.recordWalletEntry({
        type,
        category,
        projectId,
        paymentId,
        amount: Number(amount),
        currency: cur,
        description,
      });
      onUpdate(next);
      onNotify('success', 'Wallet Ledger Updated', `Immutable ${type} entry recorded.`);
      setAmount('');
      setDescription('');
      setPaymentId('');
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Could not record entry.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Internal Wallet &amp; Ledger</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Strictly separate from bank balances — allocate verified payments to project wallets and record immutable ledger entries.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5EFE6] font-mono text-[11px] font-bold text-[#2F5233]">
          <ShieldCheck className="w-4 h-4" /> Immutable Wallet Ledger
        </span>
      </div>

      {/* Wallet KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">Current Wallet Balance</span>
          <strong className="font-serif text-3xl text-[#2B231D]">
            {formatMoney(data.walletSummary.currentBalance, cur)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#2F5233] block">Total Credits</span>
          <strong className="font-serif text-3xl text-[#2F5233]">
            {formatMoney(data.walletSummary.totalCredits, cur)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#863A1F] block">Total Debits</span>
          <strong className="font-serif text-3xl text-[#863A1F]">
            {formatMoney(data.walletSummary.totalDebits, cur)}
          </strong>
        </div>
      </div>

      {/* Record Allocation / Manual Adjustment */}
      <form onSubmit={handleSubmit} className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
        <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#A64B2A]" />
          <span>Allocate Verified Payment or Record Manual Adjustment</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <AdminSelect
            label="Entry Type"
            value={type}
            onChange={(v) => setType(v as 'credit' | 'debit')}
            options={[
              { value: 'credit', label: 'Credit (Allocate / Add Funds)' },
              { value: 'debit', label: 'Debit (Subscription / Deduction)' },
            ]}
          />
          <AdminSelect
            label="Category"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'Client Advance Allocation', label: 'Client Advance Allocation' },
              { value: 'Project Milestone Allocation', label: 'Project Milestone Allocation' },
              { value: 'Hosting & Domain Subscription', label: 'Hosting & Domain Subscription' },
              { value: 'AI / Cloud Operational Cost', label: 'AI / Cloud Operational Cost' },
              { value: 'Admin Adjustment', label: 'Admin Manual Adjustment' },
            ]}
          />
          <AdminSelect
            label="Project Allocation (Optional)"
            value={projectId}
            onChange={setProjectId}
            options={[
              { value: '', label: 'General Studio Wallet' },
              ...data.projects.map((p) => ({ value: p.id, label: p.title })),
            ]}
          />
          <AdminSelect
            label="Link Verified Payment (Optional)"
            value={paymentId}
            onChange={(val) => {
              setPaymentId(val);
              const found = verifiedPayments.find((p) => p.id === val);
              if (found) {
                setAmount(String(found.amount));
                if (found.projectId) setProjectId(found.projectId);
                setDescription(`Allocated verified payment ${found.transactionId}`);
              }
            }}
            options={[
              { value: '', label: 'Manual Entry' },
              ...verifiedPayments.map((p) => ({
                value: p.id,
                label: `${p.transactionId} (${formatMoney(p.amount, p.currency)})`,
              })),
            ]}
          />
          <div>
            <span className="font-mono text-[11px] font-bold uppercase text-[#5E5146] block mb-1">Amount *</span>
            <input type="number" required min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className={inputClass} />
          </div>
          <div>
            <span className="font-mono text-[11px] font-bold uppercase text-[#5E5146] block mb-1">Description *</span>
            <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Reason / allocation note" className={inputClass} />
          </div>
        </div>
        <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> <span>Record Immutable Wallet Entry</span>
        </button>
      </form>

      {/* Immutable Ledger Table */}
      <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#2B231D]">Wallet Transaction History ({data.walletLedger.length})</h2>
        {data.walletLedger.length === 0 ? (
          <p className="text-xs text-[#8A7B6D]">No wallet allocations recorded yet.</p>
        ) : (
          <div className="divide-y divide-dashed divide-[#D8CCB8]">
            {data.walletLedger.map((entry) => (
              <div key={entry.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${entry.type === 'credit' ? 'bg-[#E5EFE6] text-[#2F5233]' : 'bg-[#F4E5DC] text-[#863A1F]'}`}>
                    {entry.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <strong className="text-[#2B231D]">{entry.description}</strong>
                    <p className="font-mono text-[10px] text-[#8A7B6D]">
                      {entry.category} • {entry.projectId ? projectMap.get(entry.projectId) || entry.projectId : 'General Wallet'} • {new Date(entry.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <strong className={`font-mono text-sm ${entry.type === 'credit' ? 'text-[#2F5233]' : 'text-[#863A1F]'}`}>
                  {entry.type === 'credit' ? '+' : '-'}{formatMoney(entry.amount, entry.currency)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
