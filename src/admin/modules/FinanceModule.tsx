import React, { useState } from 'react';
import {
  Plus,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Upload,
  FileText,
  Download,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  AdminBootstrapData,
  AdminPayment,
  PaymentKind,
  PaymentMethod,
  PaymentStatus,
  ProjectFinancialLedger,
} from '../types';
import {
  adminApi,
  downloadCsv,
  formatMoney,
  openPrintableDocument,
  readFileAsDataUrl,
} from '../api';
import { AdminSelect } from '../components/AdminControls';

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Bank Transfer',
  'NEFT/IMPS',
  'Cash',
  'International Bank Transfer',
  'Other',
];

export interface FinanceModuleProps {
  view: 'finance-overview' | 'payments' | 'ledger' | 'invoices' | 'reports';
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const FinanceModule: React.FC<FinanceModuleProps> = ({
  view,
  data,
  onUpdate,
  onNotify,
}) => {
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');

  // Manual Payment Form (Full Manual Entry — Works With or Without Linked Project)
  const [projectId, setProjectId] = useState('');
  const [clientId, setClientId] = useState('');
  const [manualClientName, setManualClientName] = useState('');
  const [manualProjectTitle, setManualProjectTitle] = useState('');
  const [payerName, setPayerName] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(data.summary.currency || 'INR');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [paymentKind, setPaymentKind] = useState<PaymentKind>('advance');
  const [reference, setReference] = useState('');
  const [initialStatus, setInitialStatus] = useState<PaymentStatus>('Pending Verification');
  const [notes, setNotes] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [receiptData, setReceiptData] = useState('');

  // Invoice creation state
  const [invProjectId, setInvProjectId] = useState('');
  const [invAmountDue, setInvAmountDue] = useState('');
  const [invDueDate, setInvDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [invDescription, setInvDescription] = useState('');
  const [invInstallment, setInvInstallment] = useState('');

  // Project change order / credit inline adjustment
  const [editingLedgerId, setEditingLedgerId] = useState<string | null>(null);
  const [changeOrderInput, setChangeOrderInput] = useState('');
  const [creditsInput, setCreditsInput] = useState('');

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const projectMap = new Map(data.projects.map((p) => [p.id, p]));
  const clientMap = new Map(data.clients.map((c) => [c.id, c]));

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedProj = projectMap.get(projectId);
      const next = await adminApi.recordPayment({
        projectId,
        clientId: clientId || selectedProj?.clientId || '',
        manualClientName,
        manualProjectTitle,
        payerName,
        transactionId: transactionId.trim() || `TXN-${Date.now().toString().slice(-6)}`,
        amount: Number(amount),
        currency,
        date,
        method,
        paymentKind,
        reference,
        status: initialStatus,
        notes,
        receiptName,
        receiptData,
      });
      onUpdate(next);
      onNotify('success', 'Payment Recorded', 'Immutable payment entry added to ledger.');
      setAmount('');
      setTransactionId('');
      setReference('');
      setManualClientName('');
      setManualProjectTitle('');
      setPayerName('');
      setNotes('');
      setReceiptName('');
      setReceiptData('');
      setShowRecordForm(false);
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not record payment.');
    }
  };

  const handlePaymentStatus = async (payment: AdminPayment, status: PaymentStatus) => {
    if (
      status === 'Refunded' &&
      !window.confirm(`Mark ${payment.transactionId} (${formatMoney(payment.amount, payment.currency)}) as Refunded?`)
    ) {
      return;
    }
    try {
      const next = await adminApi.updatePaymentStatus(payment.id, status);
      onUpdate(next);
      onNotify('success', 'Status Updated', `${payment.transactionId} → ${status}`);
    } catch (err) {
      onNotify('error', 'Error', err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handlePrintReceipt = (payment: AdminPayment) => {
    const project = projectMap.get(payment.projectId);
    const client = clientMap.get(payment.clientId);
    openPrintableDocument(
      `Receipt-${payment.transactionId}`,
      `<div class="card">
        <div class="header">
          <div>
            <h1>${data.settings.studioName}</h1>
            <div class="mono">${data.settings.businessAddress} • ${data.settings.contactPhone}</div>
          </div>
          <div style="text-align:right">
            <h2>PAYMENT RECEIPT</h2>
            <div class="mono">${data.settings.invoicePrefix}-${payment.transactionId}</div>
            <div class="mono">Date: ${payment.date}</div>
          </div>
        </div>
        <p><strong>Received From:</strong> ${client?.name || 'Client'} ${client?.company ? `(${client.company})` : ''}</p>
        <p><strong>Project:</strong> ${project?.title || payment.projectId}</p>
        <p><strong>Payment Method:</strong> ${payment.method} • <strong>Ref:</strong> ${payment.reference || 'N/A'}</p>
        <p><strong>Verification Status:</strong> ${payment.status}</p>
        <table>
          <thead><tr><th>Description</th><th>Type</th><th>Amount</th></tr></thead>
          <tbody>
            <tr>
              <td>${project?.title || 'Project Payment'}</td>
              <td style="text-transform:capitalize">${payment.paymentKind}</td>
              <td class="total">${formatMoney(payment.amount, payment.currency)}</td>
            </tr>
          </tbody>
        </table>
        ${payment.notes ? `<p class="mono" style="margin-top:16px">Notes: ${payment.notes}</p>` : ''}
        <div class="footer">Generated by ${data.settings.studioName} Manual Finance Ledger • Immutable Record ${payment.transactionId}</div>
      </div>`
    );
  };

  const handlePrintInvoice = (ledger: ProjectFinancialLedger) => {
    const client = clientMap.get(ledger.clientId);
    const tax = Math.round(((ledger.invoicedTotal * (data.settings.taxRatePercent || 0)) / 100) * 100) / 100;
    const grandTotal = ledger.invoicedTotal + tax;
    openPrintableDocument(
      `Invoice-${ledger.projectTitle}`,
      `<div class="card">
        <div class="header">
          <div>
            <h1>${data.settings.studioName}</h1>
            <div class="mono">${data.settings.businessAddress} • ${data.settings.contactPhone}</div>
          </div>
          <div style="text-align:right">
            <h2>PROJECT INVOICE</h2>
            <div class="mono">${data.settings.invoicePrefix}-${ledger.projectId.slice(-6).toUpperCase()}</div>
            <div class="mono">Issued: ${new Date().toISOString().slice(0, 10)}</div>
          </div>
        </div>
        <p><strong>Billed To:</strong> ${client?.name || ledger.clientName} ${client?.company ? `(${client.company})` : ''}</p>
        <p><strong>Project:</strong> ${ledger.projectTitle} (${ledger.category})</p>
        <table>
          <thead><tr><th>Item</th><th style="text-align:right">Amount</th></tr></thead>
          <tbody>
            <tr><td>Original Quotation</td><td style="text-align:right">${formatMoney(ledger.originalQuotation, ledger.currency)}</td></tr>
            <tr><td>Approved Change Orders</td><td style="text-align:right">${formatMoney(ledger.approvedChangeOrders, ledger.currency)}</td></tr>
            <tr><td>Credits / Adjustments</td><td style="text-align:right">-${formatMoney(ledger.credits, ledger.currency)}</td></tr>
            ${tax > 0 ? `<tr><td>Tax (${data.settings.taxRatePercent}%)</td><td style="text-align:right">${formatMoney(tax, ledger.currency)}</td></tr>` : ''}
            <tr><td><strong>Total Contract Value</strong></td><td style="text-align:right"><strong>${formatMoney(grandTotal, ledger.currency)}</strong></td></tr>
            <tr><td>Verified Payments Received</td><td style="text-align:right;color:#2F5233">-${formatMoney(ledger.netCollected, ledger.currency)}</td></tr>
            <tr><td class="total">Outstanding Balance Due</td><td class="total" style="text-align:right">${formatMoney(Math.max(0, grandTotal - ledger.netCollected), ledger.currency)}</td></tr>
          </tbody>
        </table>
        <div class="footer">Manual Bank / UPI Payment Accepted • Upload payment proof in your ${data.settings.studioName} Client Portal.</div>
      </div>`
    );
  };

  const handleBankCsvUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        onNotify('error', 'Invalid CSV', 'CSV must have a header row and at least 1 transaction row.');
        return;
      }

      // Expected columns (flexible order): date, description, reference, amount, type(credit/debit)
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const rawAmount = Number((cols[3] || cols[2] || '0').replace(/[^\d.-]/g, ''));
        const typeHint = (cols[4] || '').toLowerCase();
        return {
          date: cols[0] || new Date().toISOString().slice(0, 10),
          description: cols[1] || 'Bank transaction',
          reference: cols[2] || '',
          amount: Math.abs(Number.isFinite(rawAmount) ? rawAmount : 0),
          type: typeHint === 'debit' || rawAmount < 0 ? 'debit' : 'credit',
        };
      });

      const next = await adminApi.uploadBankStatement(rows);
      onUpdate(next);
      onNotify(
        'success',
        'CSV Imported',
        `${rows.length} bank rows loaded as unmatched. Match each row manually below.`
      );
    } catch (err) {
      onNotify('error', 'Import Failed', err instanceof Error ? err.message : 'CSV parse error.');
    }
  };

  const { summary } = data;
  const cur = summary.currency;

  // ── VIEW 1: FINANCIAL OVERVIEW ──
  if (view === 'finance-overview') {
    const cards = [
      { label: 'Verified Payments Received', val: formatMoney(summary.totalRevenueCollected, cur), tone: 'text-[#2F5233]' },
      { label: 'Pending Verification', val: formatMoney(summary.pendingPaymentVerification, cur), tone: 'text-[#8A5A12]' },
      { label: 'Outstanding Client Receivables', val: formatMoney(summary.outstandingReceivables, cur), tone: 'text-[#A64B2A]' },
      { label: 'Total Project Expenses', val: formatMoney(summary.totalProjectExpenses, cur), tone: 'text-[#863A1F]' },
      { label: 'General Studio Expenses', val: formatMoney(summary.generalStudioExpenses, cur), tone: 'text-[#863A1F]' },
      { label: 'Monthly Income (Verified)', val: formatMoney(summary.monthlyRevenue, cur), tone: 'text-[#2F5233]' },
      { label: 'Monthly Expenditure', val: formatMoney(summary.monthlyExpenses, cur), tone: 'text-[#863A1F]' },
      { label: 'Net Cash Movement', val: formatMoney(summary.netCashMovement, cur), tone: summary.netCashMovement >= 0 ? 'text-[#2F5233]' : 'text-[#863A1F]' },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Financial Overview</h1>
            <p className="font-editorial text-sm text-[#5E5146]">
              Manual-first accounting — only Verified payments count as collected revenue. Ready for future Razorpay/Cashfree plug-in.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5EFE6] border border-[#2F5233]/30 font-mono text-[11px] font-bold text-[#2F5233]">
            <ShieldCheck className="w-4 h-4" />
            <span>Server-Calculated • Gateway Optional</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8A7B6D] block">
                {c.label}
              </span>
              <span className={`font-serif text-2xl font-bold mt-1 block ${c.tone}`}>{c.val}</span>
            </div>
          ))}
        </div>

        <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#2B231D]">Project Gross Margins</h2>
          {data.projectLedgers.length === 0 ? (
            <p className="text-sm text-[#8A7B6D]">No projects yet. Create a project to inspect its gross margin.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#D8CCB8] font-mono uppercase text-[#8A7B6D]">
                    <th className="py-2 pr-3">Project</th>
                    <th className="py-2 pr-3">Verified Collected</th>
                    <th className="py-2 pr-3">Project Expenses</th>
                    <th className="py-2 pr-3">Gross Margin</th>
                    <th className="py-2">Margin %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#E3D7C3]">
                  {data.projectLedgers.map((l) => (
                    <tr key={l.projectId}>
                      <td className="py-2.5 pr-3 font-semibold text-[#2B231D]">{l.projectTitle}</td>
                      <td className="py-2.5 pr-3 font-mono text-[#2F5233]">{formatMoney(l.netCollected, l.currency)}</td>
                      <td className="py-2.5 pr-3 font-mono text-[#863A1F]">{formatMoney(l.operationalExpenses, l.currency)}</td>
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#2B231D]">{formatMoney(l.grossMargin, l.currency)}</td>
                      <td className="py-2.5 font-mono">{l.marginPercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── VIEW 2: MANUAL PAYMENT RECORDING & VERIFICATION ──
  if (view === 'payments') {
    const filtered =
      statusFilter === 'All'
        ? data.payments
        : data.payments.filter((p) => p.status === statusFilter);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Manual Payments Ledger</h1>
            <p className="font-editorial text-sm text-[#5E5146]">
              Record UPI, Bank Transfer, NEFT/IMPS, Cash &amp; International wire payments. Only Verified entries reduce balances.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'orion-payments.csv',
                  ['Transaction ID', 'Date', 'Project', 'Client', 'Amount', 'Currency', 'Method', 'Type', 'Reference', 'Status'],
                  filtered.map((p) => [
                    p.transactionId,
                    p.date,
                    projectMap.get(p.projectId)?.title || p.projectId,
                    clientMap.get(p.clientId)?.name || '',
                    p.amount,
                    p.currency,
                    p.method,
                    p.paymentKind,
                    p.reference,
                    p.status,
                  ])
                )
              }
              className="btn-workshop-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRecordForm((v) => !v)}
              className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showRecordForm ? 'Close' : 'Record Payment'}</span>
            </button>
          </div>
        </div>

        {showRecordForm && (
          <form onSubmit={handleRecordPayment} className="journal-sheet rounded-2xl p-6 border-2 border-[#A64B2A]/40 space-y-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#2B231D]">Record Manual Payment</h2>
              <p className="text-xs text-[#5E5146]">
                Link to an existing project/client OR type client &amp; project details manually below.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <AdminSelect
                label="Linked Project (Optional)"
                value={projectId}
                onChange={setProjectId}
                options={[
                  { value: '', label: 'Manual Entry (No Linked Project)' },
                  ...data.projects.map((p) => ({
                    value: p.id,
                    label: p.title,
                    hint: clientMap.get(p.clientId)?.name || 'Unassigned',
                  })),
                ]}
              />
              <AdminSelect
                label="Linked Client (Optional)"
                value={clientId}
                onChange={setClientId}
                options={[
                  { value: '', label: 'Manual Client Name' },
                  ...data.clients.map((c) => ({
                    value: c.id,
                    label: c.name,
                    hint: c.company || c.email,
                  })),
                ]}
              />
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Manual Client Name
                </span>
                <input placeholder="e.g. Aarav Sharma" value={manualClientName} onChange={(e) => setManualClientName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Manual Project / Purpose
                </span>
                <input placeholder="e.g. Bakery Website Advance" value={manualProjectTitle} onChange={(e) => setManualProjectTitle(e.target.value)} className={inputClass} />
              </div>
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Amount *
                </span>
                <input type="number" required min="0.01" step="0.01" placeholder="e.g. 8000" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
              </div>
              <AdminSelect
                label="Currency"
                value={currency}
                onChange={setCurrency}
                options={[
                  { value: 'INR', label: 'INR (₹)' },
                  { value: 'USD', label: 'USD ($)' },
                  { value: 'EUR', label: 'EUR (€)' },
                  { value: 'GBP', label: 'GBP (£)' },
                ]}
              />
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Payment Date *
                </span>
                <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
              </div>
              <AdminSelect
                label="Payment Method"
                value={method}
                onChange={(v) => setMethod(v as PaymentMethod)}
                options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
              />
              <AdminSelect
                label="Payment Type"
                value={paymentKind}
                onChange={(v) => setPaymentKind(v as PaymentKind)}
                options={[
                  { value: 'advance', label: 'Advance Payment' },
                  { value: 'milestone', label: 'Milestone Payment' },
                  { value: 'final', label: 'Final Payment' },
                  { value: 'retainer', label: 'Retainer / Support' },
                  { value: 'refund', label: 'Refund' },
                ]}
              />
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Bank / UPI Reference No.
                </span>
                <input placeholder="UTR / UPI Ref / Wire Ref" value={reference} onChange={(e) => setReference(e.target.value)} className={inputClass} />
              </div>
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Payer Account / Sender Name
                </span>
                <input placeholder="Name shown on bank/UPI statement" value={payerName} onChange={(e) => setPayerName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
                  Transaction ID (Auto if Blank)
                </span>
                <input placeholder="e.g. TXN-2026-001" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} className={inputClass} />
              </div>
              <AdminSelect
                label="Verification Status"
                value={initialStatus}
                onChange={(v) => setInitialStatus(v as PaymentStatus)}
                options={[
                  { value: 'Pending Verification', label: 'Pending Verification' },
                  { value: 'Verified', label: 'Verified (Confirmed in Bank)' },
                  { value: 'Rejected', label: 'Rejected' },
                  { value: 'Refunded', label: 'Refunded' },
                ]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{receiptName ? `Attached: ${receiptName}` : 'Attach Receipt / Screenshot'}</span>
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
              <input placeholder="Payment notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass} flex-1 min-w-[200px]`} />
            </div>
            <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
              Save Manual Payment Entry
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Pending Verification', 'Verified', 'Rejected', 'Refunded'] as const).map((st) => (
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
            <p className="font-serif text-lg font-bold text-[#2B231D]">No payments recorded</p>
            <p className="font-editorial text-sm text-[#5E5146] mt-1">
              Record manual UPI / Bank payments above or review client-uploaded payment proofs here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((pay) => (
              <div key={pay.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-xl font-bold text-[#2B231D]">
                      {formatMoney(pay.amount, pay.currency)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono text-[10px] font-bold uppercase text-[#5E5146]">
                      {pay.paymentKind} • {pay.method}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                        pay.status === 'Verified'
                          ? 'bg-[#E5EFE6] text-[#2F5233]'
                          : pay.status === 'Pending Verification'
                            ? 'bg-[#F7EFE0] text-[#8A5A12]'
                            : 'bg-[#F4E5DC] text-[#863A1F]'
                      }`}
                    >
                      {pay.status}
                    </span>
                    {pay.submittedBy === 'client' && (
                      <span className="px-2 py-0.5 rounded bg-[#F4E5DC] font-mono text-[10px] text-[#863A1F]">
                        Client Proof
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs text-[#5E5146]">
                    {pay.transactionId} •{' '}
                    {projectMap.get(pay.projectId)?.title || pay.manualProjectTitle || 'Manual Payment'} •{' '}
                    {clientMap.get(pay.clientId)?.name || pay.manualClientName || pay.payerName || 'Client'} •{' '}
                    {pay.date}
                    {pay.reference ? ` • Ref: ${pay.reference}` : ''}
                  </p>
                  {pay.notes && <p className="text-xs text-[#8A7B6D]">{pay.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {pay.status === 'Pending Verification' && (
                    <>
                      <button
                        type="button"
                        onClick={() => void handlePaymentStatus(pay, 'Verified')}
                        className="px-3 py-1.5 rounded-lg bg-[#2F5233] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePaymentStatus(pay, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  {pay.status === 'Verified' && (
                    <button
                      type="button"
                      onClick={() => void handlePaymentStatus(pay, 'Refunded')}
                      className="px-3 py-1.5 rounded-lg bg-[#EDE5D5] text-[#5E5146] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Refund</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handlePrintReceipt(pay)}
                    className="px-3 py-1.5 rounded-lg bg-[#FBF8F1] border border-[#CBBFA9] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#A64B2A]" />
                    <span>Receipt</span>
                  </button>
                  {pay.receiptData && (
                    <a
                      href={pay.receiptData}
                      download={pay.receiptName || 'receipt'}
                      className="px-2.5 py-1.5 rounded-lg bg-[#EDE5D5] text-xs font-mono text-[#2B231D]"
                    >
                      Proof
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── VIEW 3: PROJECT FINANCIAL LEDGER ──
  if (view === 'ledger') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Project Financial Ledger</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Every project has an isolated ledger. Operational expenses are strictly separated from client payment balances.
          </p>
        </div>

        {data.projectLedgers.length === 0 ? (
          <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
            <p className="font-serif text-lg font-bold text-[#2B231D]">No project ledgers yet</p>
            <p className="font-editorial text-sm text-[#5E5146] mt-1">
              Create a project first to automatically initialize its financial ledger.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.projectLedgers.map((l) => {
              const editing = editingLedgerId === l.projectId;
              return (
                <div key={l.projectId} className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#2B231D]">{l.projectTitle}</h3>
                      <p className="font-mono text-xs text-[#5E5146]">
                        Client: {l.clientName} • Status: {l.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (editing) {
                            setEditingLedgerId(null);
                          } else {
                            setEditingLedgerId(l.projectId);
                            setChangeOrderInput(String(l.approvedChangeOrders));
                            setCreditsInput(String(l.credits));
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#EDE5D5] text-xs font-semibold text-[#2B231D] cursor-pointer"
                      >
                        {editing ? 'Cancel' : 'Change Orders / Credits'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintInvoice(l)}
                        className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Invoice PDF</span>
                      </button>
                    </div>
                  </div>

                  {editing && (
                    <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#CBBFA9] flex flex-wrap items-end gap-3">
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#5E5146] block mb-1">Approved Change Orders</label>
                        <input type="number" step="0.01" value={changeOrderInput} onChange={(e) => setChangeOrderInput(e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#5E5146] block mb-1">Credits</label>
                        <input type="number" step="0.01" value={creditsInput} onChange={(e) => setCreditsInput(e.target.value)} className={inputClass} />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const next = await adminApi.updateProject(l.projectId, {
                              approvedChangeOrders: Number(changeOrderInput) || 0,
                              credits: Number(creditsInput) || 0,
                            });
                            onUpdate(next);
                            setEditingLedgerId(null);
                            onNotify('success', 'Ledger Updated', 'Change orders & credits saved.');
                          } catch (err) {
                            onNotify('error', 'Error', err instanceof Error ? err.message : 'Save failed.');
                          }
                        }}
                        className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Save Adjustments
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F6F1E7]">
                      <span className="font-mono text-[10px] text-[#8A7B6D] block">Quotation</span>
                      <strong className="text-[#2B231D]">{formatMoney(l.originalQuotation, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F1E7]">
                      <span className="font-mono text-[10px] text-[#8A7B6D] block">Change Orders</span>
                      <strong className="text-[#2B231D]">+{formatMoney(l.approvedChangeOrders, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F1E7]">
                      <span className="font-mono text-[10px] text-[#8A7B6D] block">Credits</span>
                      <strong className="text-[#2B231D]">-{formatMoney(l.credits, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#E5EFE6]">
                      <span className="font-mono text-[10px] text-[#2F5233] block">Verified Paid</span>
                      <strong className="text-[#2F5233]">{formatMoney(l.netCollected, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4E5DC]">
                      <span className="font-mono text-[10px] text-[#863A1F] block">Client Balance</span>
                      <strong className="text-[#863A1F]">{formatMoney(l.outstandingBalance, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#EDE5D5]">
                      <span className="font-mono text-[10px] text-[#5E5146] block">Expenses (Sep.)</span>
                      <strong className="text-[#2B231D]">{formatMoney(l.operationalExpenses, l.currency)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FBF8F1] border border-[#2F5233]/30">
                      <span className="font-mono text-[10px] text-[#2F5233] block">Gross Margin</span>
                      <strong className="text-[#2F5233]">{formatMoney(l.grossMargin, l.currency)}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── VIEW 4: INVOICES & RECEIPTS ──
  if (view === 'invoices') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Invoices &amp; Receipts</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Create multiple invoices per project (including EMI installments), track partial payments, and generate printable PDF invoices &amp; receipts.
          </p>
        </div>

        {/* Create Invoice Form */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const next = await adminApi.createInvoice({
                projectId: invProjectId,
                amountDue: Number(invAmountDue),
                dueDate: invDueDate,
                description: invDescription,
                installmentNumber: invInstallment ? Number(invInstallment) : undefined,
              });
              onUpdate(next);
              onNotify('success', 'Invoice Generated', 'Invoice added & client notified in portal.');
              setInvAmountDue('');
              setInvDescription('');
              setInvInstallment('');
            } catch (err) {
              onNotify('error', 'Error', err instanceof Error ? err.message : 'Could not create invoice.');
            }
          }}
          className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4"
        >
          <h2 className="font-serif text-lg font-bold text-[#2B231D]">Generate New Project Invoice</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <AdminSelect
              label="Project *"
              value={invProjectId}
              onChange={(val) => {
                setInvProjectId(val);
                const l = data.projectLedgers.find((x) => x.projectId === val);
                if (l && !invAmountDue) setInvAmountDue(String(l.outstandingBalance || l.originalQuotation));
              }}
              options={[
                { value: '', label: 'Select Project' },
                ...data.projects.map((p) => ({
                  value: p.id,
                  label: p.title,
                  hint: clientMap.get(p.clientId)?.name || 'Unassigned',
                })),
              ]}
            />
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#5E5146] block mb-1">Current Amount Due *</span>
              <input type="number" required min="1" step="0.01" value={invAmountDue} onChange={(e) => setInvAmountDue(e.target.value)} placeholder="e.g. 8000" className={inputClass} />
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#5E5146] block mb-1">Due Date *</span>
              <input type="date" required value={invDueDate} onChange={(e) => setInvDueDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#5E5146] block mb-1">EMI Installment # (Opt.)</span>
              <input type="number" min="1" value={invInstallment} onChange={(e) => setInvInstallment(e.target.value)} placeholder="e.g. 1" className={inputClass} />
            </div>
          </div>
          <input required placeholder="Payment description (e.g. 50% Project Advance / Milestone 2 / EMI #1)" value={invDescription} onChange={(e) => setInvDescription(e.target.value)} className={inputClass} />
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> <span>Generate Invoice</span>
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Generated Invoices */}
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Generated Invoices ({data.invoices.length})</h2>
            {data.invoices.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No invoices created yet. Generate an invoice above so the client can pay via UPI QR.</p>
            ) : (
              data.invoices.map((inv) => {
                const proj = projectMap.get(inv.projectId);
                const cli = clientMap.get(inv.clientId);
                return (
                  <div key={inv.id} className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <strong className="font-mono text-[#2B231D]">{inv.invoiceNumber}</strong>{' '}
                      <span className="px-2 py-0.5 rounded-full bg-[#EDE5D5] font-mono text-[10px] font-bold">{inv.status}</span>
                      <p className="text-[#5E5146] mt-0.5">
                        {proj?.title || 'Project'} • {cli?.name || 'Client'} • Due: {inv.dueDate}
                      </p>
                      <p className="font-mono text-[11px] text-[#2B231D]">
                        Amount: {formatMoney(inv.amountDue, inv.currency)} • Paid: {formatMoney(inv.paidAmount, inv.currency)} • Balance: {formatMoney(inv.remainingBalance, inv.currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openPrintableDocument(
                          inv.invoiceNumber,
                          `<div class="card"><div class="header"><div><h1>${data.settings.studioName}</h1><div class="mono">${data.settings.businessAddress}</div></div><div style="text-align:right"><h2>INVOICE</h2><div class="mono">${inv.invoiceNumber}</div><div class="mono">Date: ${inv.invoiceDate} • Due: ${inv.dueDate}</div></div></div><p><strong>Client:</strong> ${cli?.name || 'Client'}</p><p><strong>Project:</strong> ${proj?.title || 'Project'}</p><p><strong>Description:</strong> ${inv.description}</p><table><thead><tr><th>Item</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>Total Quotation</td><td style="text-align:right">${formatMoney(inv.totalQuotation, inv.currency)}</td></tr><tr><td>Previous Verified Payments</td><td style="text-align:right">${formatMoney(inv.previousPayments, inv.currency)}</td></tr><tr><td><strong>Current Invoice Amount</strong></td><td style="text-align:right"><strong>${formatMoney(inv.amountDue, inv.currency)}</strong></td></tr><tr><td>Paid Against This Invoice</td><td style="text-align:right;color:#2F5233">-${formatMoney(inv.paidAmount, inv.currency)}</td></tr><tr><td class="total">Remaining Balance Due</td><td class="total" style="text-align:right">${formatMoney(inv.remainingBalance, inv.currency)}</td></tr></tbody></table><div class="footer">Pay via UPI QR in your ${data.settings.studioName} Client Portal.</div></div>`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> <span>PDF</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Verified Payment Receipts</h2>
            {data.payments.filter((p) => p.status === 'Verified').length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No verified payments yet.</p>
            ) : (
              data.payments
                .filter((p) => p.status === 'Verified')
                .map((p) => (
                  <div key={p.id} className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#2B231D]">
                        {formatMoney(p.amount, p.currency)} — {p.transactionId}
                      </p>
                      <p className="font-mono text-[11px] text-[#5E5146]">{p.date} • {p.method}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePrintReceipt(p)}
                      className="px-3 py-1.5 rounded-lg bg-[#2F5233] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Receipt PDF</span>
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── VIEW 5: BANK RECONCILIATION (CSV Upload + Manual Match Only) ──
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Bank Reconciliation</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Upload CSV bank statements (`date,description,reference,amount,type`) and manually match against payments or expenses. Unmatched rows are never auto-verified.
          </p>
        </div>
        <label className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Upload Bank CSV</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => void handleBankCsvUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F7EFE0] border border-[#C28B37]/40 flex items-center gap-2 text-xs text-[#8A5A12]">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>
          Integrity rule: Matching a bank row links it for reconciliation audit; payment verification remains an explicit admin action in Finance → Payments.
        </span>
      </div>

      {data.bankStatements.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No bank statement rows uploaded</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            Upload a CSV export from your bank to reconcile credits against payments and debits against expenses.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.bankStatements.map((row) => (
            <div key={row.id} className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-serif font-bold text-base ${row.type === 'credit' ? 'text-[#2F5233]' : 'text-[#863A1F]'}`}>
                    {row.type === 'credit' ? '+' : '-'}{formatMoney(row.amount, cur)}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${row.reconciled ? 'bg-[#E5EFE6] text-[#2F5233]' : 'bg-[#F4E5DC] text-[#863A1F]'}`}>
                    {row.reconciled ? 'Matched' : 'Unmatched'}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#5E5146] mt-0.5">
                  {row.date} • {row.description} {row.reference ? `• Ref: ${row.reference}` : ''}
                </p>
              </div>

              <div className="w-full md:w-72">
                <AdminSelect
                  size="sm"
                  ariaLabel="Match bank transaction"
                  value={row.matchedRecordId ? `${row.matchedRecordType}:${row.matchedRecordId}` : ''}
                  onChange={async (val) => {
                    try {
                      if (!val) {
                        onUpdate(await adminApi.matchBankRow(row.id, null, null));
                      } else {
                        const [recType, recId] = val.split(':');
                        onUpdate(
                          await adminApi.matchBankRow(
                            row.id,
                            recType as 'payment' | 'expense',
                            recId
                          )
                        );
                      }
                    } catch (err) {
                      onNotify('error', 'Error', err instanceof Error ? err.message : 'Match failed.');
                    }
                  }}
                  options={[
                    { value: '', label: 'Unmatched' },
                    ...(row.type === 'credit'
                      ? data.payments.map((p) => ({
                          value: `payment:${p.id}`,
                          label: `Payment: ${p.transactionId}`,
                          hint: formatMoney(p.amount, p.currency),
                        }))
                      : data.expenses.map((exp) => ({
                          value: `expense:${exp.id}`,
                          label: `Expense: ${exp.category}`,
                          hint: formatMoney(exp.amount, exp.currency),
                        }))),
                  ]}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
