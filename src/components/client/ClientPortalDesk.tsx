import React, { useEffect, useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { AdminPayment, ProjectFinancialLedger } from '../../admin/types';
import { formatMoney, openPrintableDocument, readFileAsDataUrl } from '../../admin/api';
import { AdminSelect } from '../../admin/components/AdminControls';

interface ClientPortalResponse {
  ok: boolean;
  client: { id: string; name: string; email: string; company: string } | null;
  ledgers: ProjectFinancialLedger[];
  payments: AdminPayment[];
}

export interface ClientPortalDeskProps {
  clientEmail: string;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const ClientPortalDesk: React.FC<ClientPortalDeskProps> = ({ clientEmail, onNotify }) => {
  const [loading, setLoading] = useState(true);
  const [portal, setPortal] = useState<ClientPortalResponse | null>(null);
  const [offline, setOffline] = useState(false);

  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [reference, setReference] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [receiptData, setReceiptData] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadPortal = useCallback(async () => {
    setLoading(true);
    setOffline(false);
    try {
      const res = await fetch('/api/client/portal', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        setOffline(true);
        return;
      }
      const data = (await res.json()) as ClientPortalResponse;
      setPortal(data);
      if (data.ledgers.length > 0 && !projectId) {
        setProjectId(data.ledgers[0].projectId);
      }
    } catch {
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, [clientEmail, projectId]);

  useEffect(() => {
    void loadPortal();
  }, [loadPortal]);

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/client/payment-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: clientEmail,
          projectId,
          amount: Number(amount),
          method,
          reference,
          receiptName,
          receiptData,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify('error', 'Upload Failed', data.error || 'Could not submit payment proof.');
        return;
      }
      onNotify(
        'success',
        'Payment Proof Submitted',
        'Your proof is marked Pending Verification until Orion confirms the transaction.'
      );
      setAmount('');
      setReference('');
      setReceiptName('');
      setReceiptData('');
      await loadPortal();
    } catch {
      onNotify('error', 'Network Error', 'Could not reach the Orion backend.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="font-mono text-xs text-[#8A7B6D] py-3">Loading your project ledger…</p>;
  }

  if (offline || !portal || !portal.client) {
    return (
      <div className="p-4 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8] text-xs text-[#5E5146]">
        No active quotations or invoices are linked to <strong className="text-[#2B231D]">{clientEmail}</strong> yet.
        Once Orion creates your project, your quotations, payment requests, balances, and receipts will appear right here.
      </div>
    );
  }

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-xs text-[#2B231D] rounded-xl outline-none';

  return (
    <div className="space-y-5 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-bold text-[#2B231D]">Your Quotations &amp; Balances</h2>
        <button
          type="button"
          onClick={() => void loadPortal()}
          className="inline-flex items-center gap-1 text-xs font-mono text-[#A64B2A] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> <span>Refresh</span>
        </button>
      </div>

      {portal.ledgers.map((l) => (
        <div key={l.projectId} className="p-4 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <strong className="font-serif text-base text-[#2B231D]">{l.projectTitle}</strong>
            <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono text-[10px] font-bold">{l.status}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <div>
              <span className="text-[#8A7B6D] block">Quotation</span>
              <strong>{formatMoney(l.invoicedTotal, l.currency)}</strong>
            </div>
            <div>
              <span className="text-[#2F5233] block">Verified Paid</span>
              <strong className="text-[#2F5233]">{formatMoney(l.netCollected, l.currency)}</strong>
            </div>
            <div>
              <span className="text-[#863A1F] block">Remaining</span>
              <strong className="text-[#863A1F]">{formatMoney(l.outstandingBalance, l.currency)}</strong>
            </div>
          </div>
        </div>
      ))}

      {/* Upload Payment Proof (Always starts Pending Verification) */}
      {portal.ledgers.length > 0 && (
        <form onSubmit={handleUploadProof} className="p-4 rounded-2xl bg-[#FBF8F1] border border-[#CBBFA9] space-y-3">
          <p className="font-serif font-bold text-sm text-[#2B231D]">Upload Manual Payment Proof</p>
          <p className="text-[11px] text-[#5E5146]">
            Submitted proofs remain <strong>Pending Verification</strong> until Orion confirms receipt in the bank.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <AdminSelect
              size="sm"
              ariaLabel="Select project"
              value={projectId}
              onChange={setProjectId}
              options={portal.ledgers.map((l) => ({ value: l.projectId, label: l.projectTitle }))}
            />
            <input type="number" required min="1" step="0.01" placeholder="Amount Paid *" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
            <AdminSelect
              size="sm"
              ariaLabel="Payment method"
              value={method}
              onChange={setMethod}
              options={[
                { value: 'UPI', label: 'UPI' },
                { value: 'Bank Transfer', label: 'Bank Transfer' },
                { value: 'NEFT/IMPS', label: 'NEFT / IMPS' },
                { value: 'International Bank Transfer', label: 'International Bank Transfer' },
              ]}
            />
            <input required placeholder="UTR / Bank Reference *" value={reference} onChange={(e) => setReference(e.target.value)} className={inputClass} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EDE5D5] text-xs font-semibold text-[#2B231D] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{receiptName || 'Attach Screenshot'}</span>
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
            <button type="submit" disabled={submitting} className="btn-workshop-primary px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">
              {submitting ? 'Submitting…' : 'Submit Proof'}
            </button>
          </div>
        </form>
      )}

      {/* Client Payment Receipts */}
      {portal.payments.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-mono text-xs uppercase tracking-wider text-[#8A7B6D]">Payment History</h3>
          {portal.payments.map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-[#2B231D]">{formatMoney(p.amount, p.currency)}</span>{' '}
                <span className="font-mono text-[#5E5146]">• {p.method} • {p.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold ${p.status === 'Verified' ? 'text-[#2F5233]' : 'text-[#8A5A12]'}`}>
                  {p.status === 'Verified' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  {p.status}
                </span>
                {p.status === 'Verified' && (
                  <button
                    type="button"
                    onClick={() =>
                      openPrintableDocument(
                        `Receipt-${p.transactionId}`,
                        `<div class="card"><h1>Orion Payment Receipt</h1><p><strong>Transaction:</strong> ${p.transactionId}</p><p><strong>Amount:</strong> ${formatMoney(p.amount, p.currency)}</p><p><strong>Date:</strong> ${p.date} (${p.method})</p><p><strong>Status:</strong> Verified</p></div>`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2B231D] text-[#FBF8F1] text-[10px] cursor-pointer"
                  >
                    <FileText className="w-3 h-3" /> Receipt
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
