import React, { useState } from 'react';
import { Plus, Trash2, Upload, Repeat, Download } from 'lucide-react';
import { AdminBootstrapData, ExpenseCategory } from '../types';
import { adminApi, downloadCsv, formatMoney, readFileAsDataUrl } from '../api';
import { AdminCheckbox, AdminSelect } from '../components/AdminControls';

const CATEGORIES: ExpenseCategory[] = [
  'Hosting',
  'Domains',
  'Software Subscriptions',
  'AI Tools',
  'API Costs',
  'Cloud Services',
  'Third-Party Services',
  'Other',
];

export interface ExpensesModuleProps {
  subscriptionsOnly?: boolean;
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ExpensesModule: React.FC<ExpensesModuleProps> = ({
  subscriptionsOnly = false,
  data,
  onUpdate,
  onNotify,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [catFilter, setCatFilter] = useState<'All' | ExpenseCategory>('All');

  const [category, setCategory] = useState<ExpenseCategory>('Hosting');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(data.summary.currency || 'INR');
  const [vendor, setVendor] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState('UPI');
  const [recurring, setRecurring] = useState(subscriptionsOnly);
  const [recurringInterval, setRecurringInterval] = useState('Monthly');
  const [notes, setNotes] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [receiptData, setReceiptData] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const projectMap = new Map(data.projects.map((p) => [p.id, p.title]));

  const visibleExpenses = data.expenses.filter((exp) => {
    if (subscriptionsOnly && !exp.recurring) return false;
    if (catFilter !== 'All' && exp.category !== catFilter) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await adminApi.recordExpense({
        category,
        projectId,
        amount: Number(amount),
        currency,
        vendor,
        date,
        method,
        recurring,
        recurringInterval: recurring ? recurringInterval : '',
        notes,
        receiptName,
        receiptData,
      });
      onUpdate(next);
      onNotify('success', 'Expense Recorded', `${category} expense saved.`);
      setAmount('');
      setVendor('');
      setNotes('');
      setReceiptName('');
      setReceiptData('');
      setShowForm(false);
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not save expense.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">
            {subscriptionsOnly ? 'Recurring Subscriptions' : 'Expense Management'}
          </h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            {subscriptionsOnly
              ? 'Track recurring hosting, domains, AI tools, and SaaS subscriptions.'
              : 'Record project-specific and general studio expenses without mixing them into client balances.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'orion-expenses.csv',
                ['Date', 'Category', 'Vendor', 'Project', 'Amount', 'Currency', 'Method', 'Recurring', 'Notes'],
                visibleExpenses.map((e) => [
                  e.date,
                  e.category,
                  e.vendor,
                  e.projectId ? projectMap.get(e.projectId) || e.projectId : 'General Studio',
                  e.amount,
                  e.currency,
                  e.method,
                  e.recurring ? e.recurringInterval : 'No',
                  e.notes,
                ])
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
            <span>{showForm ? 'Close' : 'Add Expense'}</span>
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">Total Expenses</span>
          <strong className="font-serif text-2xl text-[#863A1F]">
            {formatMoney(data.summary.totalExpenses, data.summary.currency)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">Project Expenses</span>
          <strong className="font-serif text-2xl text-[#2B231D]">
            {formatMoney(data.summary.totalProjectExpenses, data.summary.currency)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">General Studio Expenses</span>
          <strong className="font-serif text-2xl text-[#2B231D]">
            {formatMoney(data.summary.generalStudioExpenses, data.summary.currency)}
          </strong>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4">
          <h2 className="font-serif text-lg font-bold text-[#2B231D]">Record Operational Expense</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AdminSelect
              value={category}
              onChange={(v) => setCategory(v as ExpenseCategory)}
              ariaLabel="Expense category"
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <AdminSelect
              value={projectId}
              onChange={setProjectId}
              ariaLabel="Linked project"
              options={[
                { value: '', label: 'General Studio Expense' },
                ...data.projects.map((p) => ({ value: p.id, label: `Project: ${p.title}` })),
              ]}
            />
            <input type="number" required min="0.01" step="0.01" placeholder="Amount *" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
            <AdminSelect
              value={currency}
              onChange={setCurrency}
              ariaLabel="Expense currency"
              options={[
                { value: 'INR', label: 'INR (₹)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
              ]}
            />
            <input placeholder="Vendor (e.g. Vercel, Namecheap, OpenAI)" value={vendor} onChange={(e) => setVendor(e.target.value)} className={inputClass} />
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            <input placeholder="Payment Method (UPI, Card, Bank)" value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass} />
            <AdminCheckbox
              checked={recurring}
              onChange={setRecurring}
              label="Recurring Subscription"
            />
            {recurring && (
              <AdminSelect
                value={recurringInterval}
                onChange={setRecurringInterval}
                ariaLabel="Billing interval"
                options={[
                  { value: 'Monthly', label: 'Monthly' },
                  { value: 'Yearly', label: 'Yearly' },
                  { value: 'Quarterly', label: 'Quarterly' },
                ]}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EDE5D5] text-xs font-semibold text-[#2B231D] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{receiptName || 'Attach Receipt'}</span>
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setReceiptName(f.name);
                  setReceiptData(await readFileAsDataUrl(f));
                }}
              />
            </label>
            <input placeholder="Notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass} flex-1`} />
          </div>
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
            Save Expense
          </button>
        </form>
      )}

      {!subscriptionsOnly && (
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                  : 'bg-[#FBF8F1] text-[#5E5146] border-[#D8CCB8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {visibleExpenses.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No expenses recorded</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Add hosting, domains, AI tools, or project-specific expenses to track real profitability.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleExpenses.map((exp) => (
            <div key={exp.id} className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="font-serif text-lg text-[#863A1F]">
                    {formatMoney(exp.amount, exp.currency)}
                  </strong>
                  <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono text-[10px] font-bold text-[#2B231D]">
                    {exp.category}
                  </span>
                  {exp.recurring && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F7EFE0] font-mono text-[10px] font-bold text-[#8A5A12]">
                      <Repeat className="w-3 h-3" /> {exp.recurringInterval}
                    </span>
                  )}
                </div>
                <p className="font-mono text-xs text-[#5E5146] mt-0.5">
                  {exp.vendor || 'Vendor'} • {exp.projectId ? `Project: ${projectMap.get(exp.projectId) || exp.projectId}` : 'General Studio'} • {exp.date} • {exp.method}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {exp.receiptData && (
                  <a href={exp.receiptData} download={exp.receiptName || 'receipt'} className="px-2.5 py-1.5 rounded-lg bg-[#EDE5D5] text-xs font-mono text-[#2B231D]">
                    Receipt
                  </a>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete ${exp.category} expense?`)) return;
                    try {
                      onUpdate(await adminApi.deleteExpense(exp.id));
                      onNotify('info', 'Expense Deleted', 'Expense removed.');
                    } catch (err) {
                      onNotify('error', 'Error', err instanceof Error ? err.message : 'Delete failed.');
                    }
                  }}
                  className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                  aria-label="Delete expense"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
