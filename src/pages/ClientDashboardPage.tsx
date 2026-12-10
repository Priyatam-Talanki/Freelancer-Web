import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Bell,
  FolderKanban,
  ArrowLeft,
  FileText,
  Upload,
  CheckCircle2,
  LogOut,
  RefreshCw,
  CreditCard,
  GitBranch,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';
import {
  AdminInvoice,
  AdminPayment,
  AdminProject,
  ClientNotification,
  PaymentSettings,
  PaymentSubmission,
  ProjectFinancialLedger,
} from '../admin/types';
import { formatMoney, readFileAsDataUrl } from '../admin/api';
import { ProjectJourneyFlowchart } from '../components/client/ProjectJourneyFlowchart';
import { ClientPaymentsSection } from '../components/client/ClientPaymentsSection';

interface ClientPortalData {
  client: { id: string; name: string; email: string; company: string } | null;
  projects: AdminProject[];
  ledgers: ProjectFinancialLedger[];
  invoices: AdminInvoice[];
  payments: AdminPayment[];
  paymentSubmissions: PaymentSubmission[];
  notifications: ClientNotification[];
  paymentSettings: PaymentSettings;
}

export const ClientDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isClient, clientChecking, logout } = useAuth();
  const { addToast } = usePlatform();

  const [portal, setPortal] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [projectTab, setProjectTab] = useState<'journey' | 'payments' | 'documents'>('journey');
  const [showNotifications, setShowNotifications] = useState(false);

  const loadPortal = useCallback(async () => {
    if (!isClient) return;
    setLoading(true);
    try {
      const res = await fetch('/api/client/portal', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (res.status === 401) {
        await logout();
        addToast('info', 'Session Expired', 'Please enter your active Client Access Code.');
        navigate('/login?tab=client');
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as ClientPortalData;
        setPortal(data);
      }
    } finally {
      setLoading(false);
    }
  }, [isClient, logout, addToast, navigate]);

  useEffect(() => {
    void loadPortal();
  }, [loadPortal]);

  if (clientChecking) {
    return (
      <section className="py-24 px-4 flex items-center justify-center">
        <div className="journal-sheet rounded-2xl px-8 py-6 text-center space-y-2 border border-[#CBBFA9]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#5E5146]">
            Verifying Client Access Code…
          </p>
        </div>
      </section>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  if (!user || !isClient) {
    return <Navigate to="/login?tab=client" replace />;
  }

  const projects = portal?.projects || [];
  const ledgers = portal?.ledgers || [];
  const notifications = portal?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const activeProjects = projects.filter((p) => p.status !== 'Completed' && p.status !== 'Cancelled').length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const totalValue = ledgers.reduce((s, l) => s + l.invoicedTotal, 0);
  const totalPaid = ledgers.reduce((s, l) => s + l.netCollected, 0);
  const totalOutstanding = ledgers.reduce((s, l) => s + l.outstandingBalance, 0);
  const pendingVerificationCount = (portal?.paymentSubmissions || []).filter(
    (s) => s.status === 'Pending Verification' || s.status === 'Under Review'
  ).length;

  const selectedProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) || null
    : null;

  const handleMarkNotificationsRead = async () => {
    await fetch('/api/client/notifications/read', {
      method: 'PATCH',
      credentials: 'include',
    });
    await loadPortal();
  };

  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      {/* Top Client Bar */}
      <div className="journal-sheet rounded-3xl p-6 border-2 border-[#CBBFA9] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#A64B2A] font-bold">
            Orion Client Portal
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">
            Welcome, {portal?.client?.name || user.name}
          </h1>
          {(user.email || user.clientCode) && (
            <p className="font-mono text-xs text-[#5E5146]">
              {user.email || `Access Code: ${user.clientCode}`}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            className="relative px-3.5 py-2 rounded-xl bg-[#F6F1E7] border border-[#D8CCB8] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#A64B2A]" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#A64B2A] text-[#FBF8F1] font-mono text-[10px]">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => void loadPortal()}
            className="px-3 py-2 rounded-xl bg-[#EDE5D5] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="px-3.5 py-2 rounded-xl bg-[#F4E5DC] text-[#863A1F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Dashboard Notifications Drawer (No Live Chat) */}
      {showNotifications && (
        <div className="journal-sheet rounded-2xl p-5 border border-[#CBBFA9] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Notifications ({notifications.length})</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void handleMarkNotificationsRead()}
                className="text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#8A7B6D]">No notifications yet.</p>
          ) : (
            <div className="divide-y divide-dashed divide-[#D8CCB8] max-h-64 overflow-y-auto" data-lenis-prevent>
              {notifications.map((n) => (
                <div key={n.id} className={`py-2.5 text-xs ${n.read ? 'opacity-70' : ''}`}>
                  <div className="flex justify-between gap-2">
                    <strong className="text-[#2B231D]">{n.title}</strong>
                    <span className="font-mono text-[10px] text-[#8A7B6D]">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-[#5E5146] mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── PROJECT DETAIL VIEW ── */}
      {selectedProject ? (
        <div className="space-y-6">
            <button
              type="button"
              onClick={() => {
                setSelectedProjectId(null);
                setShowNotifications(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
            >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Projects
          </button>

          <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold text-[#A64B2A]">
                  {selectedProject.projectCode} • {selectedProject.category}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B231D]">
                  {selectedProject.title}
                </h2>
                <p className="font-editorial text-sm text-[#5E5146] mt-1">
                  {selectedProject.clientDescription || selectedProject.description}
                </p>
              </div>
              <div className="text-right font-mono text-xs">
                <span className="px-3 py-1 rounded-full bg-[#E5EFE6] text-[#2F5233] font-bold">
                  {selectedProject.status} • {selectedProject.progress}%
                </span>
                <p className="text-[#8A7B6D] mt-2">
                  Start: {selectedProject.startDate}
                  {selectedProject.deliveryDate ? ` • Delivery: ${selectedProject.deliveryDate}` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Project Sub-Navigation */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'journey' as const, label: 'Project Journey', icon: GitBranch },
              { id: 'payments' as const, label: 'Payments & EMI', icon: CreditCard },
              { id: 'documents' as const, label: `Documents (${selectedProject.documents.length})`, icon: FileText },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setProjectTab(t.id);
                    setShowNotifications(false);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    projectTab === t.id
                      ? 'bg-[#2B231D] text-[#FBF8F1]'
                      : 'bg-[#FBF8F1] text-[#5E5146] border border-[#D8CCB8] hover:border-[#A64B2A]'
                  }`}
                >
                  <Icon className="w-4 h-4" /> <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {projectTab === 'journey' && (
            <ProjectJourneyFlowchart
              projectId={selectedProject.id}
              stages={selectedProject.stages || []}
              milestones={selectedProject.milestones || []}
              onApproveStage={async (stageId, decision, note) => {
                const res = await fetch(
                  `/api/client/projects/${encodeURIComponent(selectedProject.id)}/stages/${encodeURIComponent(stageId)}/approve`,
                  {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ decision, note }),
                  }
                );
                if (res.ok) {
                  addToast(
                    'success',
                    decision === 'approved' ? 'Stage Approved' : 'Changes Requested',
                    'Your decision has been recorded and shared with the Orion team.'
                  );
                  await loadPortal();
                }
              }}
            />
          )}

          {projectTab === 'payments' && portal && (
            <ClientPaymentsSection
              project={selectedProject}
              ledger={ledgers.find((l) => l.projectId === selectedProject.id)}
              invoices={portal.invoices.filter((i) => i.projectId === selectedProject.id)}
              payments={portal.payments.filter((p) => p.projectId === selectedProject.id)}
              submissions={portal.paymentSubmissions.filter((s) => s.projectId === selectedProject.id)}
              paymentSettings={portal.paymentSettings}
              onRefresh={loadPortal}
              onNotify={addToast}
            />
          )}

          {projectTab === 'documents' && (
            <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#2B231D]">Project Documents &amp; Deliverables</h3>
                  <p className="text-xs text-[#5E5146]">Download quotations, agreements, previews, and final deliverables, or upload project assets.</p>
                </div>
                <label className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> <span>Upload Client Asset</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const dataUrl = await readFileAsDataUrl(f);
                      const res = await fetch(
                        `/api/client/projects/${encodeURIComponent(selectedProject.id)}/documents`,
                        {
                          method: 'POST',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name: f.name, dataUrl }),
                        }
                      );
                      if (res.ok) {
                        addToast('success', 'Asset Uploaded', `${f.name} attached to ${selectedProject.title}.`);
                        await loadPortal();
                      }
                    }}
                  />
                </label>
              </div>

              {selectedProject.documents.length === 0 ? (
                <p className="text-xs text-[#8A7B6D]">No documents uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedProject.documents.map((doc) => (
                    <div key={doc.id} className="p-3.5 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#A64B2A]" />
                        <div>
                          <strong className="text-[#2B231D]">{doc.name}</strong>
                          <p className="font-mono text-[10px] text-[#8A7B6D]">
                            {doc.category || 'Document'} • {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {doc.dataUrl && (
                        <a
                          href={doc.dataUrl}
                          download={doc.name}
                          className="px-3 py-1.5 rounded-lg bg-[#2B231D] text-[#FBF8F1] font-semibold inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* ── CLIENT OVERVIEW ── */
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              { label: 'Active Projects', val: String(activeProjects) },
              { label: 'Completed', val: String(completedProjects) },
              { label: 'Pending Proofs', val: String(pendingVerificationCount) },
              { label: 'Total Value', val: formatMoney(totalValue, 'INR') },
              { label: 'Verified Paid', val: formatMoney(totalPaid, 'INR') },
              { label: 'Outstanding', val: formatMoney(totalOutstanding, 'INR') },
            ].map((k) => (
              <div key={k.label} className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8]">
                <span className="font-mono text-[10px] uppercase text-[#8A7B6D] block">{k.label}</span>
                <strong className="font-serif text-xl text-[#2B231D]">{k.val}</strong>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#2B231D] inline-flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-[#A64B2A]" />
              <span>Your Projects ({projects.length})</span>
            </h2>
            {projects.length === 0 ? (
              <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8] space-y-2">
                <CheckCircle2 className="w-6 h-6 text-[#2F5233] mx-auto" />
                <p className="font-serif text-lg font-bold text-[#2B231D]">No active projects linked yet</p>
                <p className="text-xs text-[#5E5146] max-w-md mx-auto">
                  Once Orion creates a project under <strong>{user.email}</strong>, your interactive Project Journey flowchart, invoices, UPI QR payments, and documents will appear right here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div key={p.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-[#A64B2A]">{p.projectCode}</span>
                        <h3 className="font-serif text-xl font-bold text-[#2B231D]">{p.title}</h3>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E5EFE6] font-mono text-[10px] font-bold text-[#2F5233]">
                        {p.status}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-[#5E5146]">
                      Current Stage: <strong>{p.currentStageName}</strong> • Progress: <strong>{p.progress}%</strong>
                    </p>
                    {p.deliveryDate && (
                      <p className="font-mono text-[11px] text-[#8A7B6D]">Expected Delivery: {p.deliveryDate}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(p.id);
                        setProjectTab('journey');
                      }}
                      className="btn-workshop-primary w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      View Project Journey &amp; Payments
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
