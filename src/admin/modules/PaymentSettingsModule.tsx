import React, { useState, useEffect } from 'react';
import { QrCode, Upload, Save, ShieldCheck } from 'lucide-react';
import { AdminBootstrapData } from '../types';
import { adminApi, readFileAsDataUrl } from '../api';

export interface PaymentSettingsModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const PaymentSettingsModule: React.FC<PaymentSettingsModuleProps> = ({
  data,
  onUpdate,
  onNotify,
}) => {
  const [recipientName, setRecipientName] = useState(data.paymentSettings.recipientName);
  const [upiId, setUpiId] = useState(data.paymentSettings.upiId);
  const [qrImageUrl, setQrImageUrl] = useState(data.paymentSettings.qrImageUrl || '/images/upi-qr.jpg');
  const [bankDisplayInfo, setBankDisplayInfo] = useState(data.paymentSettings.bankDisplayInfo);
  const [instructions, setInstructions] = useState(data.paymentSettings.instructions);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setRecipientName(data.paymentSettings.recipientName);
    setUpiId(data.paymentSettings.upiId);
    setQrImageUrl(data.paymentSettings.qrImageUrl || '/images/upi-qr.jpg');
    setBankDisplayInfo(data.paymentSettings.bankDisplayInfo);
    setInstructions(data.paymentSettings.instructions);
  }, [data.paymentSettings]);

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3.5 py-2.5 text-sm text-[#2B231D] rounded-xl outline-none';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next = await adminApi.updatePaymentSettings({
        recipientName,
        upiId,
        qrImageUrl,
        bankDisplayInfo,
        instructions,
      });
      onUpdate(next);
      onNotify('success', 'Payment Settings Saved', 'Client portal UPI QR & instructions updated.');
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Payment Settings (UPI QR)</h1>
        <p className="font-editorial text-sm text-[#5E5146]">
          Configure the direct UPI QR code, recipient name, UPI ID, and client payment instructions—no third-party payment gateway required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-7 journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Business / Recipient Name</label>
            <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">UPI ID (Optional — Enables Prefilled Amount QR)</label>
            <input placeholder="e.g. yourname@ybl or yourname@okicici" value={upiId} onChange={(e) => setUpiId(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Bank Display Info (Safe Public Label Only)</label>
            <input placeholder="e.g. Kotak Mahindra Bank (Direct UPI)" value={bankDisplayInfo} onChange={(e) => setBankDisplayInfo(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Client Payment Instructions</label>
            <textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} className={inputClass} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom QR Image</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setQrImageUrl(await readFileAsDataUrl(f));
                }}
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save Payment Settings'}</span>
            </button>
          </div>
        </form>

        {/* Live QR Preview Card */}
        <div className="lg:col-span-5 journal-sheet rounded-2xl p-6 border border-[#D8CCB8] flex flex-col items-center text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5EFE6] text-[11px] font-mono font-bold text-[#2F5233]">
            <QrCode className="w-3.5 h-3.5" />
            <span>Active Client Portal UPI QR</span>
          </div>
          <div className="w-64 rounded-2xl overflow-hidden border-2 border-[#CBBFA9] shadow-book bg-[#0D0D0D]">
            <img
              src={qrImageUrl || '/images/upi-qr.jpg'}
              alt={`UPI QR Code for ${recipientName}`}
              className="w-full h-auto object-contain"
            />
          </div>
          <div>
            <p className="font-serif font-bold text-lg text-[#2B231D]">{recipientName}</p>
            {upiId && <p className="font-mono text-xs text-[#A64B2A]">{upiId}</p>}
            <p className="font-mono text-[11px] text-[#5E5146] mt-1">{bankDisplayInfo}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F6F1E7] text-[11px] text-[#5E5146] flex items-center gap-2 text-left">
            <ShieldCheck className="w-4 h-4 text-[#2F5233] shrink-0" />
            <span>Sensitive banking credentials are never stored or exposed to clients.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
