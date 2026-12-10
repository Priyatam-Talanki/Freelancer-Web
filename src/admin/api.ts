import { AdminBootstrapData } from './types';

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Backend API server is not reachable. Start it locally with "npm run server" alongside "npm run dev".'
    );
  }

  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  bootstrap: () => requestJson<AdminBootstrapData>('/api/admin/bootstrap'),

  // Clients
  createClient: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/clients', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateClient: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/clients/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteClient: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/clients/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Client Access Codes (WhatsApp Deal Codes)
  createClientCode: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/client-codes', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateClientCode: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/client-codes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteClientCode: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/client-codes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Leads
  createLead: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/leads', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateLead: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  convertLead: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/leads/${encodeURIComponent(id)}/convert`, {
      method: 'POST',
    }),
  deleteLead: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Projects
  createProject: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateProject: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteProject: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  updateProjectEmi: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/projects/${encodeURIComponent(id)}/emi`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  decideEarlyRepayment: (id: string, requestId: string, status: 'Approved' | 'Rejected') =>
    requestJson<AdminBootstrapData>(`/api/admin/projects/${encodeURIComponent(id)}/early-repayment`, {
      method: 'PATCH',
      body: JSON.stringify({ requestId, status }),
    }),

  // Payment Settings (UPI QR & Instructions)
  updatePaymentSettings: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/payment-settings', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  // Invoices
  createInvoice: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/invoices', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteInvoice: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/invoices/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Payment Verification Submissions
  editSubmission: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/payment-submissions/${encodeURIComponent(id)}/edit`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  approveSubmission: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/payment-submissions/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  rejectSubmission: (id: string, reason: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/payment-submissions/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  requestResubmitSubmission: (id: string, reason: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/payment-submissions/${encodeURIComponent(id)}/resubmit`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Wallet Ledger
  recordWalletEntry: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/wallet', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Payments (Immutable Manual Ledger)
  recordPayment: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/payments', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updatePaymentStatus: (id: string, status: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/payments/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Expenses
  recordExpense: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/expenses', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteExpense: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/expenses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Bank Reconciliation
  uploadBankStatement: (rows: Record<string, unknown>[]) =>
    requestJson<AdminBootstrapData>('/api/admin/reconciliation', {
      method: 'POST',
      body: JSON.stringify({ rows }),
    }),
  matchBankRow: (
    id: string,
    matchedRecordType: 'payment' | 'expense' | null,
    matchedRecordId: string | null
  ) =>
    requestJson<AdminBootstrapData>(`/api/admin/reconciliation/${encodeURIComponent(id)}/match`, {
      method: 'PATCH',
      body: JSON.stringify({ matchedRecordType, matchedRecordId }),
    }),

  // Services
  createService: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateService: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteService: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Portfolio
  createPortfolio: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/portfolio', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updatePortfolio: (id: string, body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deletePortfolio: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Website CMS
  saveCmsDraft: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/cms', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  publishCms: () =>
    requestJson<AdminBootstrapData>('/api/admin/cms/publish', {
      method: 'POST',
    }),

  // Communication
  createMessage: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/messages', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteMessage: (id: string) =>
    requestJson<AdminBootstrapData>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Settings & Security
  updateSettings: (body: Record<string, unknown>) =>
    requestJson<AdminBootstrapData>('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

export function formatMoney(amount: number, currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toLocaleString()}`;
  }
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function openPrintableDocument(title: string, htmlBody: string) {
  const win = window.open('', '_blank', 'width=860,height=900');
  if (!win) return;
  // Strip any accidental <script> or inline event handlers from printable content
  const safeBody = htmlBody
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '');
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; background: #FBF8F1; color: #2B231D; margin: 36px; line-height: 1.5; }
    h1, h2, h3 { margin: 0 0 8px; }
    .mono { font-family: 'Courier New', monospace; font-size: 12px; color: #5E5146; }
    .card { border: 1px solid #CBBFA9; border-radius: 12px; padding: 24px; background: #FFFFFF; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #A64B2A; padding-bottom: 16px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #E3D7C3; }
    th { font-family: 'Courier New', monospace; font-size: 11px; text-transform: uppercase; color: #5E5146; }
    .total { font-weight: bold; font-size: 16px; color: #2F5233; }
    .footer { margin-top: 28px; font-size: 11px; color: #8A7B6D; text-align: center; }
    @media print { body { background: #FFFFFF; margin: 16px; } }
  </style>
</head>
<body>
  ${safeBody}
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
