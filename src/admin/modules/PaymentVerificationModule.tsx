import React, { useState } from 'react';
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { AdminBootstrapData, PaymentSubmission, SubmissionStatus } from '../types';
import { adminApi, formatMoney } from '../api';
import { AdminSelect } from '../components/AdminControls';

export interface PaymentVerificationModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const PaymentVerificationModule: React.FC<PaymentVerificationModuleProps> = ({
  data,
  onUpdate,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | SubmissionStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Editable verification fields
  const [editUtr, setEditUtr] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const clientMap = new Map(data.clients.map((c) => [c.id, c]));
  const projectMap = new Map(data.projects.map((p) => [p.id, p]));
  const invoiceMap = new Map(data.invoices.map((i) => [i.id, i]));

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const selected = selectedId
    ? data.paymentSubmissions.find((s) => s.id === selectedId) || null
    : null;

  const openSubmission = (sub: PaymentSubmission) => {
    setSelectedId(sub.id);
    setEditUtr(sub.utr || sub.ocrExtracted.utr || '');
    setEditAmount(String(sub.submittedAmount || sub.ocrExtracted.amount || sub.expectedAmount || ''));
    setReason(sub.rejectionReason || '');
  };

  // ── SPLIT-SCREEN MANUAL VERIFICATION WORKSPACE ──
  if (selected) {
    const client = clientMap.get(selected.clientId);
    const project = projectMap.get(selected.projectId);
    const invoice = invoiceMap.get(selected.invoiceId);
    const prevPayments = data.payments.filter((p) => p.projectId === selected.projectId && p.status === 'Verified');
    const isPdf = selected.screenshotName.toLowerCase().endsWith('.pdf') || selected.screenshotType === 'application/pdf';

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Payment Verification Queue</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT SIDE: Original Uploaded Screenshot / Document */}
          <div className="lg:col-span-6 journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#2B231D]">Uploaded Payment Evidence</h2>
              <a
                href={selected.screenshotData}
                download={selected.screenshotName}
                className="text-xs font-mono text-[#A64B2A] hover:underline"
              >
                Download Original
              </a>
            </div>
            <p className="font-mono text-[11px] text-[#8A7B6D]">{selected.screenshotName}</p>
            <div className="rounded-xl overflow-hidden border border-[#D8CCB8] bg-[#EDE5D5] flex items-center justify-center min-h-[360px]">
              {isPdf ? (
                <iframe src={selected.screenshotData} title="Payment PDF" className="w-full h-[520px]" />
              ) : (
                <img
                  src={selected.screenshotData}
                  alt={`Payment proof ${selected.submissionCode}`}
                  className="max-h-[560px] w-auto object-contain"
                />
              )}
            </div>
          </div>

          {/* RIGHT SIDE: OCR Extracted Info, Duplicate Check & Manual Approval Controls */}
          <div className="lg:col-span-6 space-y-4">
            <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#A64B2A] font-bold">
                    {selected.submissionCode} • Manual Kotak Bank Check Required
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#2B231D]">
                    {client?.name || 'Client'} — {project?.title || 'Project'}
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F7EFE0] font-mono text-[10px] font-bold text-[#8A5A12]">
                  {selected.status}
                </span>
              </div>

              {/* Duplicate UTR Security Check */}
              <div
                className={`p-3 rounded-xl flex items-center gap-2 text-xs font-mono ${
                  selected.isDuplicateUtr
                    ? 'bg-[#F4E5DC] border border-[#A64B2A] text-[#863A1F] font-bold'
                    : 'bg-[#E5EFE6] border border-[#2F5233]/30 text-[#2F5233]'
                }`}
              >
                {selected.isDuplicateUtr ? (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>WARNING: Duplicate UTR detected! This reference was already credited.</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>UTR Duplicate Check Passed — Not previously credited.</span>
                  </>
                )}
              </div>

              {/* Expected vs OCR Table */}
              <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3]">
                <div>
                  <span className="font-mono text-[10px] text-[#8A7B6D] block">Expected Invoice Amount</span>
                  <strong className="font-serif text-base text-[#2B231D]">
                    {formatMoney(selected.expectedAmount, selected.currency)}
                  </strong>
                  {invoice && <span className="font-mono text-[10px] text-[#5E5146] block">{invoice.invoiceNumber}</span>}
                </div>
                <div>
                  <span className="font-mono text-[10px] text-[#8A7B6D] block">OCR Extracted Amount</span>
                  <strong className="font-serif text-base text-[#A64B2A]">
                    {selected.ocrExtracted.amount !== null
                      ? formatMoney(selected.ocrExtracted.amount, selected.currency)
                      : 'Unavailable — Manual Review'}
                  </strong>
                </div>
                <div><span className="font-mono text-[10px] text-[#8A7B6D] block">OCR Date / Time</span><span>{selected.ocrExtracted.date || 'Unavailable'} {selected.ocrExtracted.time || ''}</span></div>
                <div><span className="font-mono text-[10px] text-[#8A7B6D] block">OCR Payer</span><span>{selected.ocrExtracted.payerName || selected.ocrExtracted.payerUpiId || 'Unavailable'}</span></div>
                <div><span className="font-mono text-[10px] text-[#8A7B6D] block">OCR Payee</span><span>{selected.ocrExtracted.payeeName || 'Unavailable'}</span></div>
                <div><span className="font-mono text-[10px] text-[#8A7B6D] block">OCR Status</span><span>{selected.ocrExtracted.paymentStatus || 'Unavailable'}</span></div>
              </div>

              {/* Editable Verified Values */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Confirmed UTR / Reference</label>
                  <input value={editUtr} onChange={(e) => setEditUtr(e.target.value)} placeholder="12-digit UTR" className={inputClass} />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">Confirmed Bank Credit Amount</label>
                  <input type="number" step="0.01" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} className={inputClass} />
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const next = await adminApi.editSubmission(selected.id, {
                      utr: editUtr,
                      submittedAmount: Number(editAmount) || 0,
                    });
                    onUpdate(next);
                    onNotify('info', 'Details Saved', 'Extracted details updated (status: Under Review).');
                  } catch (err) {
                    onNotify('error', 'Failed', err instanceof Error ? err.message : 'Save failed.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="btn-workshop-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> <span>Save Edited Details</span>
              </button>

              {/* Reject / Resubmit Reason */}
              <div>
                <label className="font-mono text-[10px] uppercase text-[#5E5146] block mb-1">
                  Rejection / Resubmission Reason (shown to client if rejected)
                </label>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. UTR not visible in screenshot, or credit not received in Kotak Bank yet"
                  className={inputClass}
                />
              </div>

              {/* Action Buttons */}
              {selected.status !== 'Approved' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy || selected.isDuplicateUtr}
                    onClick={async () => {
                      if (!window.confirm('Have you confirmed this exact amount was credited in your Kotak bank account?')) return;
                      setBusy(true);
                      try {
                        const next = await adminApi.approveSubmission(selected.id, {
                          utr: editUtr,
                          approvedAmount: Number(editAmount) || selected.expectedAmount,
                        });
                        onUpdate(next);
                        onNotify('success', 'Payment Approved', 'Invoice, financial ledger, and client dashboard updated.');
                      } catch (err) {
                        onNotify('error', 'Approval Blocked', err instanceof Error ? err.message : 'Failed.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#2F5233] hover:bg-[#223D25] text-[#FBF8F1] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> <span>Approve Payment</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        const next = await adminApi.rejectSubmission(selected.id, reason);
                        onUpdate(next);
                        onNotify('info', 'Payment Rejected', 'Client has been notified with the reason.');
                      } catch (err) {
                        onNotify('error', 'Error', err instanceof Error ? err.message : 'Failed.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#F4E5DC] hover:bg-[#EBD3C4] text-[#863A1F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> <span>Reject Payment</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        const next = await adminApi.requestResubmitSubmission(
                          selected.id,
                          reason || 'Please upload a clearer screenshot showing the 12-digit UTR number.'
                        );
                        onUpdate(next);
                        onNotify('info', 'Resubmission Requested', 'Client has been asked for a new screenshot.');
                      } catch (err) {
                        onNotify('error', 'Error', err instanceof Error ? err.message : 'Failed.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#EDE5D5] text-[#2B231D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" /> <span>Request New Screenshot</span>
                  </button>
                </div>
              )}
            </div>

            {/* Previous Payment History */}
            <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-2">
              <h3 className="font-serif text-base font-bold text-[#2B231D]">
                Previous Verified Payments ({prevPayments.length})
              </h3>
              {prevPayments.length === 0 ? (
                <p className="text-xs text-[#8A7B6D]">No previous verified payments on this project.</p>
              ) : (
                prevPayments.map((p) => (
                  <div key={p.id} className="text-xs font-mono flex justify-between py-1.5 border-b border-dashed border-[#E3D7C3]">
                    <span>{p.date} • {p.reference || p.transactionId}</span>
                    <strong className="text-[#2F5233]">{formatMoney(p.amount, p.currency)}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── SUBMISSIONS TABLE ──
  const filtered = data.paymentSubmissions.filter((s) => {
    if (statusFilter !== 'All' && s.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const cName = clientMap.get(s.clientId)?.name || '';
    const pName = projectMap.get(s.projectId)?.title || '';
    return (
      s.submissionCode.toLowerCase().includes(q) ||
      cName.toLowerCase().includes(q) ||
      pName.toLowerCase().includes(q) ||
      (s.utr || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Payment Verification</h1>
        <p className="font-editorial text-sm text-[#5E5146]">
          Review client-uploaded UPI screenshots and OCR data. Always confirm credit in Kotak Bank before approving.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search submission ID, client, project, UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="w-full md:w-56">
          <AdminSelect
            size="sm"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as 'All' | SubmissionStatus)}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'Pending Verification', label: 'Pending Verification' },
              { value: 'Under Review', label: 'Under Review' },
              { value: 'Approved', label: 'Approved' },
              { value: 'Rejected', label: 'Rejected' },
              { value: 'Requires Resubmission', label: 'Requires Resubmission' },
            ]}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <p className="font-serif text-lg font-bold text-[#2B231D]">No payment submissions in queue</p>
          <p className="font-editorial text-sm text-[#5E5146] mt-1">
            When clients upload UPI screenshots via their portal, OCR results appear here for manual verification.
          </p>
        </div>
      ) : (
        <div className="journal-sheet rounded-2xl border border-[#D8CCB8] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#D8CCB8] bg-[#F6F1E7] font-mono uppercase text-[10px] text-[#5E5146]">
                <th className="py-3 px-4">Submission</th>
                <th className="py-3 px-4">Client &amp; Project</th>
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Expected</th>
                <th className="py-3 px-4">OCR Amount</th>
                <th className="py-3 px-4">UTR</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dashed divide-[#E3D7C3]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#F6F1E7]/60">
                  <td className="py-3 px-4 font-mono font-bold text-[#2B231D]">
                    {s.submissionCode}
                    <span className="block text-[10px] font-normal text-[#8A7B6D]">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <strong className="text-[#2B231D] block">{clientMap.get(s.clientId)?.name || 'Client'}</strong>
                    <span className="text-[#5E5146]">{projectMap.get(s.projectId)?.title || 'Project'}</span>
                  </td>
                  <td className="py-3 px-4 font-mono">{invoiceMap.get(s.invoiceId)?.invoiceNumber || '—'}</td>
                  <td className="py-3 px-4 font-mono font-bold">{formatMoney(s.expectedAmount, s.currency)}</td>
                  <td className="py-3 px-4 font-mono">
                    {s.ocrExtracted.amount !== null ? formatMoney(s.ocrExtracted.amount, s.currency) : 'Manual'}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {s.utr || '—'}
                    {s.isDuplicateUtr && <span className="block text-[10px] text-[#863A1F] font-bold">DUPLICATE</span>}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                        s.status === 'Approved'
                          ? 'bg-[#E5EFE6] text-[#2F5233]'
                          : s.status === 'Pending Verification' || s.status === 'Under Review'
                            ? 'bg-[#F7EFE0] text-[#8A5A12]'
                            : 'bg-[#F4E5DC] text-[#863A1F]'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => openSubmission(s)}
                      className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] font-semibold cursor-pointer"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
