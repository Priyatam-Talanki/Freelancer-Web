import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import {
  QrCode,
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Percent,
  X,
  ScanLine,
} from 'lucide-react';
import {
  AdminInvoice,
  AdminPayment,
  AdminProject,
  PaymentSettings,
  PaymentSubmission,
  ProjectFinancialLedger,
} from '../../admin/types';
import { formatMoney, openPrintableDocument, readFileAsDataUrl } from '../../admin/api';
import { OcrExtractedPayment, runPaymentScreenshotOcr } from '../../lib/paymentOcr';
import { previewReducingBalanceEmi } from '../../lib/emiCalculator';
import { AdminSelect } from '../../admin/components/AdminControls';

export interface ClientPaymentsSectionProps {
  project: AdminProject;
  ledger?: ProjectFinancialLedger;
  invoices: AdminInvoice[];
  payments: AdminPayment[];
  submissions: PaymentSubmission[];
  paymentSettings: PaymentSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ClientPaymentsSection: React.FC<ClientPaymentsSectionProps> = ({
  project,
  ledger,
  invoices,
  payments,
  submissions,
  paymentSettings,
  onRefresh,
  onNotify,
}) => {
  const cur = project.currency || 'INR';

  // Pay Now Modal State
  const [payingInvoice, setPayingInvoice] = useState<{
    invoiceId: string;
    label: string;
    amount: number;
    installmentNumber?: number;
  } | null>(null);
  const [dynamicQrDataUrl, setDynamicQrDataUrl] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState('');
  const [screenshotData, setScreenshotData] = useState('');
  const [screenshotType, setScreenshotType] = useState('');
  const [ocrProgress, setOcrProgress] = useState<number | null>(null);
  const [ocrExtracted, setOcrExtracted] = useState<OcrExtractedPayment | null>(null);
  const [manualUtr, setManualUtr] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  // EMI Selection State
  const [selectedMode, setSelectedMode] = useState<'full' | 'advance_balance' | 'emi'>(
    project.paymentMode || 'advance_balance'
  );
  const [emiDuration, setEmiDuration] = useState<number>(project.emi?.installmentsCount || 6);
  const [earlyType, setEarlyType] = useState<'partial' | 'full_settlement' | 'early_closure'>('full_settlement');
  const [earlyAmount, setEarlyAmount] = useState('');

  // Lock background page scroll while PAY NOW modal is open
  useEffect(() => {
    if (!payingInvoice) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [payingInvoice]);

  // Generate prefilled UPI URI QR when UPI ID is configured
  useEffect(() => {
    if (!payingInvoice || !paymentSettings.upiId) {
      setDynamicQrDataUrl('');
      return;
    }
    const upiUri = `upi://pay?pa=${encodeURIComponent(paymentSettings.upiId)}&pn=${encodeURIComponent(
      paymentSettings.recipientName || 'Orion'
    )}&am=${payingInvoice.amount.toFixed(2)}&cu=${encodeURIComponent(cur)}&tn=${encodeURIComponent(
      payingInvoice.label
    )}`;

    void QRCode.toDataURL(upiUri, { width: 240, margin: 1 })
      .then(setDynamicQrDataUrl)
      .catch(() => setDynamicQrDataUrl(''));
  }, [payingInvoice, paymentSettings.upiId, paymentSettings.recipientName, cur]);

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(jpg|jpeg|png|pdf)$/i.test(file.name)) {
      onNotify('error', 'Unsupported File', 'Please upload JPG, JPEG, PNG, or PDF.');
      return;
    }
    setScreenshotName(file.name);
    setScreenshotType(file.type || 'image/png');
    setScreenshotData(await readFileAsDataUrl(file));
    setOcrProgress(5);

    try {
      const result = await runPaymentScreenshotOcr(file, (pct) => setOcrProgress(pct));
      setOcrExtracted(result.extracted);
      if (result.extracted.utr) setManualUtr(result.extracted.utr);
      if (result.extracted.amount) setManualAmount(String(result.extracted.amount));
      onNotify(
        'info',
        result.isPdf ? 'PDF Attached' : 'OCR Scan Complete',
        result.isPdf
          ? 'PDF uploaded for manual admin verification.'
          : 'Extracted fields are shown below. Admin will verify bank credit manually.'
      );
    } catch {
      setOcrExtracted({
        amount: null,
        utr: null,
        date: null,
        time: null,
        payerName: null,
        payerUpiId: null,
        payeeName: null,
        paymentStatus: null,
      });
    } finally {
      setOcrProgress(null);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || !screenshotData) {
      onNotify('error', 'Screenshot Required', 'Please upload your UPI payment screenshot first.');
      return;
    }
    setSubmittingProof(true);
    try {
      const res = await fetch('/api/client/payment-submissions', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          invoiceId: payingInvoice.invoiceId,
          installmentNumber: payingInvoice.installmentNumber,
          expectedAmount: payingInvoice.amount,
          screenshotName,
          screenshotData,
          screenshotType,
          ocrExtracted: ocrExtracted || {},
          utr: manualUtr.trim(),
          submittedAmount: Number(manualAmount) || payingInvoice.amount,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify('error', 'Submission Blocked', data.error || 'Could not submit payment proof.');
        return;
      }
      onNotify(
        'success',
        'Proof Submitted — Pending Verification',
        'Your screenshot & OCR details have been sent to Orion for manual bank verification.'
      );
      setPayingInvoice(null);
      setScreenshotName('');
      setScreenshotData('');
      setOcrExtracted(null);
      setManualUtr('');
      setManualAmount('');
      await onRefresh();
    } finally {
      setSubmittingProof(false);
    }
  };

  const emiPreview = project.emi?.enabled
    ? previewReducingBalanceEmi({
        projectValue: project.emi.eligibleAmount || project.quotationAmount,
        advancePayment: project.emi.minAdvance || project.advanceRequired || 0,
        monthlyInterestRatePercent: project.emi.monthlyInterestRate ?? 2,
        installmentsCount: emiDuration,
        firstInstallmentDate: project.emi.firstInstallmentDate,
        monthlyDueDay: project.emi.monthlyDueDay || 5,
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Financial Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">Total Project Cost</span>
          <strong className="font-serif text-xl text-[#2B231D]">
            {formatMoney(ledger?.invoicedTotal ?? project.quotationAmount, cur)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#2F5233] block">Verified Paid</span>
          <strong className="font-serif text-xl text-[#2F5233]">
            {formatMoney(ledger?.netCollected || 0, cur)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#863A1F] block">Outstanding Balance</span>
          <strong className="font-serif text-xl text-[#863A1F]">
            {formatMoney(ledger?.outstandingBalance ?? project.quotationAmount, cur)}
          </strong>
        </div>
        <div className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
          <span className="font-mono text-[10px] uppercase text-[#8A5A12] block">Pending Verification</span>
          <strong className="font-serif text-xl text-[#8A5A12]">
            {formatMoney(
              submissions
                .filter((s) => s.status === 'Pending Verification' || s.status === 'Under Review')
                .reduce((acc, s) => acc + s.submittedAmount, 0),
              cur
            )}
          </strong>
        </div>
      </div>

      {/* 3 Payment Options + Optional EMI Calculator */}
      <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-4">
        <h3 className="font-serif text-lg font-bold text-[#2B231D]">Payment Arrangement Options</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'full' as const, title: 'Full Payment', desc: 'Pay the full project amount in one UPI transfer.' },
            { id: 'advance_balance' as const, title: 'Advance + Balance', desc: project.paymentTerms || '50% advance, 50% on delivery.' },
            {
              id: 'emi' as const,
              title: 'Monthly EMI (2%/mo)',
              desc: project.emi?.enabled
                ? 'Optional reducing-balance monthly installments.'
                : 'Not enabled for this project.',
              disabled: !project.emi?.enabled,
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={opt.disabled}
              onClick={() => setSelectedMode(opt.id)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                selectedMode === opt.id
                  ? 'bg-[#2B231D] text-[#FBF8F1] border-[#2B231D]'
                  : 'bg-[#F6F1E7] text-[#2B231D] border-[#D8CCB8] hover:border-[#A64B2A]'
              }`}
            >
              <strong className="font-serif text-base block">{opt.title}</strong>
              <span className={`text-xs block mt-1 ${selectedMode === opt.id ? 'text-[#E5C384]' : 'text-[#5E5146]'}`}>
                {opt.desc}
              </span>
            </button>
          ))}
        </div>

        {selectedMode === 'emi' && project.emi?.enabled && emiPreview && (
          <div className="p-5 rounded-2xl bg-[#F6F1E7] border border-[#CBBFA9] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-[#A64B2A]" />
                <strong className="font-serif text-base text-[#2B231D]">
                  Reducing-Balance EMI Calculator ({emiPreview.monthlyInterestRatePercent}% / month)
                </strong>
              </div>
              <div className="w-44">
                <AdminSelect
                  size="sm"
                  value={String(emiDuration)}
                  onChange={(v) => setEmiDuration(Number(v))}
                  options={[3, 6, 9, 12, 18, 24].map((m) => ({ value: String(m), label: `${m} Months` }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Principal</span><strong>{formatMoney(emiPreview.principal, cur)}</strong></div>
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Rate/mo</span><strong>{emiPreview.monthlyInterestRatePercent}%</strong></div>
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Duration</span><strong>{emiPreview.installmentsCount} mo</strong></div>
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Monthly EMI</span><strong className="text-[#A64B2A]">{formatMoney(emiPreview.monthlyEmi, cur)}</strong></div>
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Total Interest</span><strong>{formatMoney(emiPreview.totalInterest, cur)}</strong></div>
              <div className="p-2.5 rounded-xl bg-[#FBF8F1]"><span className="text-[#8A7B6D] block text-[10px]">Total w/ Advance</span><strong className="text-[#2F5233]">{formatMoney(emiPreview.totalProjectCostWithInterest, cur)}</strong></div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono text-left">
                <thead>
                  <tr className="border-b border-[#CBBFA9] text-[#8A7B6D]">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">Due Date</th>
                    <th className="py-1.5 pr-2">Opening</th>
                    <th className="py-1.5 pr-2">Interest</th>
                    <th className="py-1.5 pr-2">Principal</th>
                    <th className="py-1.5 pr-2">EMI</th>
                    <th className="py-1.5 pr-2">Remaining</th>
                    <th className="py-1.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#D8CCB8]">
                  {(project.emi.acceptedByClient && project.emi.schedule ? project.emi.schedule : emiPreview.schedule).map((row) => {
                    const rowStatus: string = 'status' in row ? String(row.status) : 'Upcoming';
                    const rowInvoiceId: string =
                      'invoiceId' in row && typeof row.invoiceId === 'string' ? row.invoiceId : '';
                    return (
                      <tr key={row.installmentNumber}>
                        <td className="py-2 pr-2 font-bold">{row.installmentNumber}</td>
                        <td className="py-2 pr-2">{row.dueDate}</td>
                        <td className="py-2 pr-2">{formatMoney(row.openingPrincipal, cur)}</td>
                        <td className="py-2 pr-2">{formatMoney(row.interestComponent, cur)}</td>
                        <td className="py-2 pr-2">{formatMoney(row.principalComponent, cur)}</td>
                        <td className="py-2 pr-2 font-bold text-[#2B231D]">{formatMoney(row.totalInstallment, cur)}</td>
                        <td className="py-2 pr-2">{formatMoney(row.remainingPrincipal, cur)}</td>
                        <td className="py-2">
                          {project.emi?.acceptedByClient && rowStatus !== 'Paid' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPayingInvoice({
                                  invoiceId: rowInvoiceId,
                                  label: `${project.projectCode} EMI #${row.installmentNumber}`,
                                  amount: row.totalInstallment,
                                  installmentNumber: row.installmentNumber,
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-[#A64B2A] text-[#FBF8F1] font-sans font-semibold cursor-pointer"
                            >
                              Pay EMI
                            </button>
                          ) : (
                            <span>{rowStatus}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(
                    `/api/client/projects/${encodeURIComponent(project.id)}/emi/select`,
                    {
                      method: 'POST',
                      credentials: 'include',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ paymentMode: 'emi', installmentsCount: emiDuration }),
                    }
                  );
                  if (res.ok) {
                    onNotify('success', 'EMI Schedule Accepted', `Locked ${emiDuration}-month EMI plan.`);
                    await onRefresh();
                  }
                }}
                className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {project.emi.acceptedByClient ? 'Update EMI Duration' : 'Accept EMI Schedule'}
              </button>

              {project.emi.acceptedByClient && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-44">
                    <AdminSelect
                      size="sm"
                      value={earlyType}
                      onChange={(v) => setEarlyType(v as 'partial' | 'full_settlement' | 'early_closure')}
                      options={[
                        { value: 'partial', label: 'Partial Principal' },
                        { value: 'full_settlement', label: 'Full Settlement' },
                        { value: 'early_closure', label: 'Early Closure' },
                      ]}
                    />
                  </div>
                  <input
                    type="number"
                    placeholder="Amount"
                    value={earlyAmount}
                    onChange={(e) => setEarlyAmount(e.target.value)}
                    className="w-28 bg-[#FBF8F1] border border-[#CBBFA9] rounded-xl px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(
                        `/api/client/projects/${encodeURIComponent(project.id)}/emi/early-repayment`,
                        {
                          method: 'POST',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ type: earlyType, amount: Number(earlyAmount) || 0 }),
                        }
                      );
                      if (res.ok) {
                        onNotify('success', 'Request Sent', 'Early repayment request sent to admin for approval.');
                        setEarlyAmount('');
                        await onRefresh();
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#2B231D] text-[#FBF8F1] text-xs font-semibold cursor-pointer"
                  >
                    Request Early Repay
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Invoices with PAY NOW button */}
      <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#2B231D]">Invoices ({invoices.length})</h3>
          {invoices.length === 0 && (ledger?.outstandingBalance || project.quotationAmount) > 0 && (
            <button
              type="button"
              onClick={() =>
                setPayingInvoice({
                  invoiceId: '',
                  label: `${project.projectCode || project.title} Payment`,
                  amount: ledger?.outstandingBalance || project.quotationAmount,
                })
              }
              className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-4 h-4" /> <span>PAY NOW (UPI QR)</span>
            </button>
          )}
        </div>

        {invoices.length === 0 ? (
          <p className="text-xs text-[#8A7B6D]">
            No separate invoices issued yet. You can still pay your outstanding balance directly via UPI QR above.
          </p>
        ) : (
          invoices.map((inv) => (
            <div key={inv.id} className="p-4 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <strong className="font-mono text-[#2B231D]">{inv.invoiceNumber}</strong>
                  <span className="px-2 py-0.5 rounded-full bg-[#EDE5D5] font-mono text-[10px] font-bold">{inv.status}</span>
                </div>
                <p className="text-[#5E5146] mt-0.5">{inv.description} • Due: {inv.dueDate}</p>
                <p className="font-mono text-[11px] text-[#2B231D] mt-0.5">
                  Due: {formatMoney(inv.amountDue, inv.currency)} • Paid: {formatMoney(inv.paidAmount, inv.currency)} • Balance: <strong>{formatMoney(inv.remainingBalance, inv.currency)}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {inv.status !== 'Paid' && (
                  <button
                    type="button"
                    onClick={() =>
                      setPayingInvoice({
                        invoiceId: inv.id,
                        label: `${inv.invoiceNumber} — ${inv.description}`,
                        amount: inv.remainingBalance,
                        installmentNumber: inv.installmentNumber,
                      })
                    }
                    className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" /> <span>PAY NOW</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    openPrintableDocument(
                      inv.invoiceNumber,
                      `<div class="card"><h1>Orion Invoice ${inv.invoiceNumber}</h1><p>Project: ${project.title}</p><p>Description: ${inv.description}</p><p>Amount Due: ${formatMoney(inv.amountDue, inv.currency)}</p><p>Paid: ${formatMoney(inv.paidAmount, inv.currency)}</p><p class="total">Remaining: ${formatMoney(inv.remainingBalance, inv.currency)}</p></div>`
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-[#FBF8F1] border border-[#CBBFA9] text-[#2B231D] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> PDF
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Submitted Proofs & Verification Status */}
      {submissions.length > 0 && (
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <h3 className="font-serif text-lg font-bold text-[#2B231D]">Your Payment Submissions</h3>
          {submissions.map((sub) => (
            <div key={sub.id} className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="font-mono text-[#2B231D]">{sub.submissionCode}</strong> •{' '}
                  <strong>{formatMoney(sub.submittedAmount, sub.currency)}</strong>
                  {sub.utr && <span className="font-mono text-[#5E5146]"> • UTR: {sub.utr}</span>}
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                    sub.status === 'Approved'
                      ? 'bg-[#E5EFE6] text-[#2F5233]'
                      : sub.status === 'Pending Verification' || sub.status === 'Under Review'
                        ? 'bg-[#F7EFE0] text-[#8A5A12]'
                        : 'bg-[#F4E5DC] text-[#863A1F]'
                  }`}
                >
                  {sub.status === 'Approved' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  {sub.status}
                </span>
              </div>
              {(sub.status === 'Rejected' || sub.status === 'Requires Resubmission') && (
                <div className="p-2.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Reason: {sub.rejectionReason || 'Please upload a clearer screenshot.'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPayingInvoice({
                        invoiceId: sub.invoiceId,
                        label: `Resubmission for ${sub.submissionCode}`,
                        amount: sub.expectedAmount,
                        installmentNumber: sub.installmentNumber,
                      })
                    }
                    className="px-3 py-1 rounded-lg bg-[#A64B2A] text-[#FBF8F1] font-semibold cursor-pointer"
                  >
                    Upload New Proof
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Verified Receipts */}
      {payments.filter((p) => p.status === 'Verified').length > 0 && (
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-2">
          <h3 className="font-serif text-lg font-bold text-[#2B231D]">Verified Payment Receipts</h3>
          {payments
            .filter((p) => p.status === 'Verified')
            .map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#E5EFE6]/60 flex items-center justify-between text-xs">
                <span>
                  <strong className="text-[#2F5233]">{formatMoney(p.amount, p.currency)}</strong> • {p.date} • Ref: {p.reference || p.transactionId}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openPrintableDocument(
                      `Receipt-${p.transactionId}`,
                      `<div class="card"><h1>Orion Payment Receipt</h1><p>Project: ${project.title}</p><p>Amount: ${formatMoney(p.amount, p.currency)}</p><p>Date: ${p.date}</p><p>Reference: ${p.reference || p.transactionId}</p><p>Status: Verified</p></div>`
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-[#2F5233] text-[#FBF8F1] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3 h-3" /> Download Receipt
                </button>
              </div>
            ))}
        </div>
      )}

      {/* ── PAY NOW: UPI QR + SCREENSHOT UPLOAD + OCR EXTRACTION MODAL (Portaled above all page layers) ── */}
      {payingInvoice &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-[#2B231D]/65 backdrop-blur-xs">
            <div
              data-lenis-prevent
              className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto overscroll-contain journal-sheet rounded-3xl border-2 border-[#CBBFA9] shadow-book p-5 sm:p-8 space-y-5 relative z-[121]"
            >
            <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8CCB8] pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#A64B2A] font-bold">
                  Direct UPI QR Payment
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#2B231D]">{payingInvoice.label}</h2>
                <p className="font-serif text-xl font-bold text-[#2F5233] mt-1">
                  Payable Amount: {formatMoney(payingInvoice.amount, cur)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="p-2 rounded-xl bg-[#EDE5D5] text-[#2B231D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Step 1: Scan PhonePe / UPI QR */}
              <div className="p-4 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8] flex flex-col items-center text-center space-y-3">
                <span className="font-mono text-[11px] font-bold uppercase text-[#2B231D]">
                  1. Scan &amp; Pay via PhonePe / GPay / Paytm
                </span>
                <div className="w-48 sm:w-56 rounded-2xl overflow-hidden border-2 border-[#CBBFA9] bg-[#0D0D0D]">
                  <img
                    src={dynamicQrDataUrl || paymentSettings.qrImageUrl || '/images/upi-qr.jpg'}
                    alt={`UPI QR for ${paymentSettings.recipientName}`}
                    className="w-full h-auto object-contain"
                  />
                </div>
                <div className="text-xs space-y-0.5">
                  <p className="font-serif font-bold text-sm text-[#2B231D]">{paymentSettings.recipientName}</p>
                  {paymentSettings.upiId && <p className="font-mono text-[#A64B2A]">{paymentSettings.upiId}</p>}
                  <p className="text-[11px] text-[#5E5146]">{paymentSettings.instructions}</p>
                </div>
              </div>

              {/* Step 2: Upload Payment Screenshot + OCR Extraction */}
              <form onSubmit={handleSubmitProof} className="space-y-3.5">
                <span className="font-mono text-[11px] font-bold uppercase text-[#2B231D] block">
                  2. Upload Payment Screenshot (JPG / PNG / PDF)
                </span>

                <label className="w-full p-4 rounded-2xl border-2 border-dashed border-[#A64B2A]/50 bg-[#FBF8F1] hover:bg-[#F4E5DC]/40 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-[#A64B2A]" />
                  <span className="text-xs font-semibold text-[#2B231D]">
                    {screenshotName || 'Click to upload GPay / PhonePe / Paytm screenshot'}
                  </span>
                  <span className="font-mono text-[10px] text-[#8A7B6D]">
                    Automatic OCR extracts Amount, UTR, Date &amp; Payer details
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) => void handleFilePick(e.target.files?.[0])}
                  />
                </label>

                {ocrProgress !== null && (
                  <div className="p-3 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] text-xs font-mono flex items-center gap-2">
                    <ScanLine className="w-4 h-4 animate-pulse" />
                    <span>Running Tesseract OCR extraction… {ocrProgress}%</span>
                  </div>
                )}

                {ocrExtracted && (
                  <div className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] text-[11px] font-mono space-y-1">
                    <p className="font-bold text-[#2B231D] uppercase">OCR Extracted Fields (Unverified):</p>
                    <p>Amount: {ocrExtracted.amount !== null ? formatMoney(ocrExtracted.amount, cur) : 'Unavailable — Manual Review'}</p>
                    <p>UTR / Ref: {ocrExtracted.utr || 'Unavailable — Manual Review'}</p>
                    <p>Date / Time: {ocrExtracted.date || 'Unavailable'} {ocrExtracted.time || ''}</p>
                    <p>Payer: {ocrExtracted.payerName || ocrExtracted.payerUpiId || 'Unavailable'}</p>
                    <p>Payee: {ocrExtracted.payeeName || 'Unavailable'}</p>
                    <p>Status: {ocrExtracted.paymentStatus || 'Unavailable'}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">UTR / Ref Number</label>
                    <input
                      value={manualUtr}
                      onChange={(e) => setManualUtr(e.target.value)}
                      placeholder="12-digit UTR (if visible)"
                      className="w-full bg-[#FBF8F1] border border-[#CBBFA9] rounded-xl px-3 py-2 text-xs text-[#2B231D]"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Amount Paid</label>
                    <input
                      type="number"
                      step="0.01"
                      value={manualAmount}
                      onChange={(e) => setManualAmount(e.target.value)}
                      placeholder={String(payingInvoice.amount)}
                      className="w-full bg-[#FBF8F1] border border-[#CBBFA9] rounded-xl px-3 py-2 text-xs text-[#2B231D]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingProof || ocrProgress !== null || !screenshotData}
                  className="btn-workshop-primary w-full py-3 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {submittingProof ? 'Submitting for Verification…' : 'Submit Proof for Manual Admin Verification'}
                </button>
              </form>
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  );
};
