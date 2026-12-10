import React from 'react';
import {
  LayoutDashboard,
  Users,
  KeyRound,
  UserPlus,
  GitBranch,
  CheckSquare,
  Wallet,
  CreditCard,
  ShieldCheck,
  QrCode,
  BookMarked,
  FileText,
  FileBarChart,
  Home,
  Tag,
  Briefcase,
  Quote,
  Newspaper,
  Search,
  BarChart3,
  PieChart,
  TrendingUp,
  Building2,
  Shield,
  Plug,
  Bell,
  Lock,
  X,
} from 'lucide-react';
import { AdminSectionId } from './types';

interface SidebarItem {
  id: AdminSectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

interface SidebarGroup {
  title?: string;
  items: SidebarItem[];
}

export interface AdminSidebarProps {
  studioName: string;
  activeSection: AdminSectionId;
  onSelect: (id: AdminSectionId) => void;
  counts: {
    newLeads: number;
    pendingPayments: number;
    activeProjects: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  studioName,
  activeSection,
  onSelect,
  counts,
  mobileOpen,
  onCloseMobile,
}) => {
  const groups: SidebarGroup[] = [
    {
      items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }],
    },
    {
      title: 'BUSINESS',
      items: [
        { id: 'project-development', label: 'Project Development', icon: GitBranch, badge: counts.activeProjects },
        { id: 'clients', label: 'Clients', icon: Users },
        { id: 'client-codes', label: 'Client Codes', icon: KeyRound },
        { id: 'leads', label: 'Leads & Enquiries', icon: UserPlus, badge: counts.newLeads },
        { id: 'tasks', label: 'Tasks & Milestones', icon: CheckSquare },
      ],
    },
    {
      title: 'FINANCE & UPI',
      items: [
        { id: 'payment-verification', label: 'Payment Verification', icon: ShieldCheck, badge: counts.pendingPayments },
        { id: 'payment-settings', label: 'Payment Settings (QR)', icon: QrCode },
        { id: 'invoices', label: 'Invoices & Receipts', icon: FileText },
        { id: 'payments', label: 'Manual Payments', icon: CreditCard },
        { id: 'wallet', label: 'Wallet & Ledger', icon: Wallet },
        { id: 'ledger', label: 'Project Ledger', icon: BookMarked },
        { id: 'finance-overview', label: 'Financial Overview', icon: FileBarChart },
        { id: 'reports', label: 'Bank Reconciliation', icon: FileBarChart },
      ],
    },
    {
      title: 'WEBSITE',
      items: [
        { id: 'cms-home', label: 'Homepage Editor', icon: Home },
        { id: 'services', label: 'Services & Pricing', icon: Tag },
        { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
        { id: 'cms-testimonials', label: 'Testimonials & FAQ', icon: Quote },
        { id: 'cms-blog', label: 'Blog', icon: Newspaper },
        { id: 'cms-seo', label: 'SEO Management', icon: Search },
      ],
    },
    {
      title: 'ANALYTICS',
      items: [
        { id: 'analytics-business', label: 'Business Analytics', icon: BarChart3 },
        { id: 'analytics-clients', label: 'Client Analytics', icon: PieChart },
        { id: 'analytics-projects', label: 'Project Analytics', icon: TrendingUp },
      ],
    },
    {
      title: 'SETTINGS',
      items: [
        { id: 'settings-business', label: 'Business Profile', icon: Building2 },
        { id: 'settings-team', label: 'Team & Permissions', icon: Shield },
        { id: 'settings-integrations', label: 'Integrations', icon: Plug },
        { id: 'settings-notifications', label: 'Notifications', icon: Bell },
        { id: 'settings-security', label: 'Security & Audit Logs', icon: Lock },
      ],
    },
  ];

  const handleClick = (id: AdminSectionId) => {
    onSelect(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="w-64 shrink-0 bg-[#FBF8F1] border-r border-[#D8CCB8] flex flex-col h-full">
      <div className="px-5 py-4 border-b border-dashed border-[#D8CCB8] flex items-center justify-between">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#A64B2A] font-bold block">
            Control Room
          </span>
          <span className="font-serif font-bold text-xl text-[#2B231D]">{studioName}</span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#5E5146] hover:bg-[#EDE5D5] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        data-lenis-prevent
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4 space-y-5"
        aria-label="Admin navigation"
      >
        {groups.map((group, idx) => (
          <div key={group.title || `group-${idx}`} className="space-y-1">
            {group.title && (
              <span className="px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8A7B6D] block mb-1.5">
                {group.title}
              </span>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleClick(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 lg:py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer min-h-[42px] lg:min-h-[36px] ${
                    active
                      ? 'bg-[#2B231D] text-[#FBF8F1] font-semibold shadow-sm'
                      : 'text-[#5E5146] hover:bg-[#EDE5D5] hover:text-[#2B231D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E5C384]' : 'text-[#A64B2A]'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                        active ? 'bg-[#A64B2A] text-[#FBF8F1]' : 'bg-[#F4E5DC] text-[#863A1F]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block sticky top-20 h-[calc(100vh-5rem)]">{sidebarContent}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden flex">
          <div className="fixed inset-0 bg-[#2B231D]/55 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 h-[100dvh] max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
