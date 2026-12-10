import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  ExternalLink,
  RefreshCw,
  Menu,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';
import { AdminBootstrapData, AdminSectionId } from '../admin/types';
import { adminApi } from '../admin/api';
import { AdminSidebar } from '../admin/AdminSidebar';
import { OverviewModule } from '../admin/modules/OverviewModule';

const ProjectDevelopmentModule = React.lazy(() =>
  import('../admin/modules/ProjectDevelopmentModule').then((m) => ({
    default: m.ProjectDevelopmentModule,
  }))
);
const LeadsModule = React.lazy(() =>
  import('../admin/modules/LeadsModule').then((m) => ({ default: m.LeadsModule }))
);
const ClientsModule = React.lazy(() =>
  import('../admin/modules/ClientsModule').then((m) => ({ default: m.ClientsModule }))
);
const ClientCodesModule = React.lazy(() =>
  import('../admin/modules/ClientCodesModule').then((m) => ({ default: m.ClientCodesModule }))
);
const ProjectsModule = React.lazy(() =>
  import('../admin/modules/ProjectsModule').then((m) => ({ default: m.ProjectsModule }))
);
const FinanceModule = React.lazy(() =>
  import('../admin/modules/FinanceModule').then((m) => ({ default: m.FinanceModule }))
);
const PaymentVerificationModule = React.lazy(() =>
  import('../admin/modules/PaymentVerificationModule').then((m) => ({
    default: m.PaymentVerificationModule,
  }))
);
const PaymentSettingsModule = React.lazy(() =>
  import('../admin/modules/PaymentSettingsModule').then((m) => ({
    default: m.PaymentSettingsModule,
  }))
);
const WalletModule = React.lazy(() =>
  import('../admin/modules/WalletModule').then((m) => ({ default: m.WalletModule }))
);
const WebsiteCmsModule = React.lazy(() =>
  import('../admin/modules/WebsiteCmsModule').then((m) => ({ default: m.WebsiteCmsModule }))
);
const AnalyticsModule = React.lazy(() =>
  import('../admin/modules/AnalyticsModule').then((m) => ({ default: m.AnalyticsModule }))
);
const SettingsModule = React.lazy(() =>
  import('../admin/modules/SettingsModule').then((m) => ({ default: m.SettingsModule }))
);

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, adminChecking, logout } = useAuth();
  const { addToast } = usePlatform();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<AdminBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await adminApi.bootstrap();
      setData(res);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Could not load Orion business database. Start local server with "npm run server".'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void fetchData();
    }
  }, [isAdmin, fetchData]);

  if (adminChecking) {
    return (
      <section className="py-24 px-4 flex items-center justify-center">
        <div className="journal-sheet rounded-2xl px-8 py-6 text-center space-y-2 border border-[#CBBFA9]">
          <ShieldCheck className="w-6 h-6 text-[#A64B2A] mx-auto animate-pulse" />
          <p className="font-mono text-xs uppercase tracking-widest text-[#5E5146]">
            Verifying Admin Session…
          </p>
        </div>
      </section>
    );
  }

  if (!isAdmin || !user) {
    return <Navigate to="/login?tab=admin" replace />;
  }

  const handleSignOut = async () => {
    await logout();
    addToast('info', 'Admin Signed Out', 'Your HttpOnly admin session has been cleared.');
    navigate('/login?tab=admin');
  };

  const renderSection = () => {
    if (loading && !data) {
      return (
        <div className="py-20 text-center font-mono text-xs text-[#8A7B6D]">
          Loading Orion Control Room database…
        </div>
      );
    }

    if (loadError && !data) {
      return (
        <div className="journal-sheet rounded-2xl p-8 border-2 border-[#A64B2A]/40 max-w-xl mx-auto text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#A64B2A] mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-[#2B231D]">Backend Database Offline</h2>
          <p className="text-sm text-[#5E5146]">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchData()}
            className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Connection</span>
          </button>
        </div>
      );
    }

    if (!data) return null;

    switch (activeSection) {
      case 'overview':
        return <OverviewModule data={data} onNavigate={setActiveSection} />;
      case 'project-development':
      case 'projects':
        return <ProjectDevelopmentModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'leads':
        return <LeadsModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'clients':
        return <ClientsModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'client-codes':
        return <ClientCodesModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'tasks':
        return <ProjectsModule mode="tasks" data={data} onUpdate={setData} onNotify={addToast} />;
      case 'payment-verification':
        return <PaymentVerificationModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'payment-settings':
        return <PaymentSettingsModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'wallet':
        return <WalletModule data={data} onUpdate={setData} onNotify={addToast} />;
      case 'finance-overview':
      case 'payments':
      case 'ledger':
      case 'invoices':
      case 'reports':
        return (
          <FinanceModule
            view={activeSection}
            data={data}
            onUpdate={setData}
            onNotify={addToast}
          />
        );
      case 'cms-home':
      case 'services':
      case 'portfolio':
      case 'cms-testimonials':
      case 'cms-blog':
      case 'cms-seo':
        return (
          <WebsiteCmsModule
            view={activeSection}
            data={data}
            onUpdate={setData}
            onNotify={addToast}
          />
        );
      case 'analytics-business':
      case 'analytics-clients':
      case 'analytics-projects':
        return <AnalyticsModule view={activeSection} data={data} />;
      case 'settings-business':
      case 'settings-team':
      case 'settings-integrations':
      case 'settings-notifications':
      case 'settings-security':
        return (
          <SettingsModule
            view={activeSection}
            data={data}
            onUpdate={setData}
            onNotify={addToast}
          />
        );
      default:
        return <OverviewModule data={data} onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex border-t border-[#D8CCB8] bg-[#F6F1E7]">
      <AdminSidebar
        studioName={data?.settings.studioName || 'Orion'}
        activeSection={activeSection}
        onSelect={(section) => {
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        counts={{
          newLeads: data?.summary.newEnquiries || 0,
          pendingPayments:
            (data?.paymentSubmissions.filter(
              (s) => s.status === 'Pending Verification' || s.status === 'Under Review'
            ).length || 0) +
            (data?.payments.filter((p) => p.status === 'Pending Verification').length || 0),
          activeProjects: data?.summary.activeProjects || 0,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Control Bar */}
        <div className="bg-[#FBF8F1]/90 backdrop-blur-md border-b border-[#D8CCB8] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#EDE5D5] text-[#2B231D] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EFE6] border border-[#2F5233]/25 font-mono text-[10px] font-bold text-[#2F5233]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{user.email}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchData()}
              className="px-3 py-1.5 rounded-xl bg-[#EDE5D5] hover:bg-[#E3D7C3] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-3 py-1.5 rounded-xl bg-[#FBF8F1] border border-[#CBBFA9] text-xs font-semibold text-[#2B231D] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Public Site</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="px-3 py-1.5 rounded-xl bg-[#F4E5DC] hover:bg-[#EBD3C4] text-[#863A1F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Active Module Workspace */}
        <div key={activeSection} className="p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <React.Suspense
            fallback={
              <div className="py-16 text-center font-mono text-xs text-[#8A7B6D]">
                Loading module…
              </div>
            }
          >
            {renderSection()}
          </React.Suspense>
        </div>
      </div>
    </div>
  );
};
