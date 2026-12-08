import React from 'react';
import {
  Wallet,
  Clock,
  FolderKanban,
  CheckCircle2,
  UserPlus,
  TrendingUp,
  Percent,
  Calendar,
  Activity,
  ArrowRight,
  CheckSquare,
} from 'lucide-react';
import { AdminBootstrapData, AdminSectionId } from '../types';
import { formatMoney } from '../api';

export interface OverviewModuleProps {
  data: AdminBootstrapData;
  onNavigate: (section: AdminSectionId) => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({ data, onNavigate }) => {
  const { summary, leads, payments, projects, auditLogs } = data;
  const cur = summary.currency;

  const kpis = [
    { label: 'Total Revenue Collected', value: formatMoney(summary.totalRevenueCollected, cur), icon: Wallet, tone: 'text-[#2F5233] bg-[#E5EFE6]', to: 'finance-overview' as const },
    { label: 'Outstanding Receivables', value: formatMoney(summary.outstandingReceivables, cur), icon: Clock, tone: 'text-[#A64B2A] bg-[#F4E5DC]', to: 'ledger' as const },
    { label: 'Active Projects', value: String(summary.activeProjects), icon: FolderKanban, tone: 'text-[#2B231D] bg-[#EDE5D5]', to: 'project-development' as const },
    { label: 'Completed Projects', value: String(summary.completedProjects), icon: CheckCircle2, tone: 'text-[#2F5233] bg-[#E5EFE6]', to: 'project-development' as const },
    { label: 'New Enquiries', value: String(summary.newEnquiries), icon: UserPlus, tone: 'text-[#A64B2A] bg-[#F4E5DC]', to: 'leads' as const },
    { label: 'Monthly Revenue', value: formatMoney(summary.monthlyRevenue, cur), icon: TrendingUp, tone: 'text-[#2F5233] bg-[#E5EFE6]', to: 'finance-overview' as const },
    { label: 'Monthly Profit', value: formatMoney(summary.monthlyProfit, cur), icon: TrendingUp, tone: summary.monthlyProfit >= 0 ? 'text-[#2F5233] bg-[#E5EFE6]' : 'text-[#863A1F] bg-[#F4E5DC]', to: 'analytics-business' as const },
    { label: 'Lead Conversion Rate', value: `${summary.conversionRate}%`, icon: Percent, tone: 'text-[#8A5A12] bg-[#F7EFE0]', to: 'leads' as const },
  ];

  const upcomingDeadlines = [...projects]
    .filter((p) => p.deliveryDate && p.status !== 'Completed' && p.status !== 'Cancelled')
    .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate))
    .slice(0, 5);

  const pendingTasks = projects
    .flatMap((p) => p.tasks.filter((t) => !t.done).map((t) => ({ ...t, projectTitle: p.title })))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Business Overview</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            Live metrics calculated directly from verified database records — zero fabricated numbers.
          </p>
        </div>
        {summary.pendingPaymentVerification > 0 && (
          <button
            type="button"
            onClick={() => onNavigate('payments')}
            className="px-4 py-2 rounded-xl bg-[#F7EFE0] border border-[#C28B37]/50 text-xs font-mono font-bold text-[#8A5A12] inline-flex items-center gap-2 cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            <span>
              Pending Verification: {formatMoney(summary.pendingPaymentVerification, cur)}
            </span>
          </button>
        )}
      </div>

      {/* 9 Key Business Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.to)}
              className="text-left journal-sheet rounded-2xl p-5 border border-[#D8CCB8] hover:border-[#A64B2A] transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#8A7B6D] block truncate">
                  {kpi.label}
                </span>
                <span className="font-serif text-2xl font-bold text-[#2B231D] mt-1 block truncate">
                  {kpi.value}
                </span>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Operational Feeds */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Client Enquiries */}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Recent Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-mono text-[#A64B2A] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {leads.length === 0 ? (
            <p className="font-editorial text-sm text-[#8A7B6D] py-4">
              No enquiries recorded yet. Incoming website leads or manually added prospects appear here.
            </p>
          ) : (
            <div className="divide-y divide-dashed divide-[#D8CCB8]">
              {leads.slice(0, 5).map((lead) => (
                <div key={lead.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#2B231D] truncate">{lead.name}</p>
                    <p className="font-mono text-[11px] text-[#5E5146] truncate">
                      {lead.serviceInterested} • {lead.country} • {lead.source}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5D5] text-[#2B231D] font-mono text-[10px] font-bold shrink-0">
                    {lead.stage}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Recent Payments</h2>
            <button
              type="button"
              onClick={() => onNavigate('payments')}
              className="text-xs font-mono text-[#A64B2A] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {payments.length === 0 ? (
            <p className="font-editorial text-sm text-[#8A7B6D] py-4">
              No payments recorded yet. Record manual UPI/Bank payments in Finance → Payments.
            </p>
          ) : (
            <div className="divide-y divide-dashed divide-[#D8CCB8]">
              {payments.slice(0, 5).map((pay) => (
                <div key={pay.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#2B231D] truncate">
                      {formatMoney(pay.amount, pay.currency)}{' '}
                      <span className="font-mono text-xs text-[#8A7B6D]">({pay.method})</span>
                    </p>
                    <p className="font-mono text-[11px] text-[#5E5146] truncate">
                      {pay.transactionId} • {pay.date}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold shrink-0 ${
                      pay.status === 'Verified'
                        ? 'bg-[#E5EFE6] text-[#2F5233]'
                        : pay.status === 'Pending Verification'
                          ? 'bg-[#F7EFE0] text-[#8A5A12]'
                          : 'bg-[#F4E5DC] text-[#863A1F]'
                    }`}
                  >
                    {pay.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines & Pending Tasks */}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#A64B2A]" />
              <span>Upcoming Deadlines &amp; Pending Tasks</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
            >
              All tasks
            </button>
          </div>
          {upcomingDeadlines.length === 0 && pendingTasks.length === 0 ? (
            <p className="font-editorial text-sm text-[#8A7B6D] py-2">
              No upcoming deadlines or open tasks yet.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingDeadlines.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#F6F1E7] border border-[#E3D7C3] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#2B231D]">{p.title}</p>
                    <p className="font-mono text-[11px] text-[#5E5146]">{p.status}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#A64B2A]">{p.deliveryDate}</span>
                </div>
              ))}
              {pendingTasks.map((t) => (
                <div key={t.id} className="flex items-center gap-2 text-xs text-[#5E5146]">
                  <CheckSquare className="w-3.5 h-3.5 text-[#A64B2A] shrink-0" />
                  <span className="font-medium text-[#2B231D]">{t.title}</span>
                  <span className="font-mono text-[10px] text-[#8A7B6D]">({t.projectTitle})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest Activity / Audit Trail */}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D] inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2F5233]" />
              <span>Latest Activity</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('settings-security')}
              className="text-xs font-mono text-[#A64B2A] hover:underline cursor-pointer"
            >
              Audit log
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="font-editorial text-sm text-[#8A7B6D] py-2">No activity logged yet.</p>
          ) : (
            <div className="divide-y divide-dashed divide-[#D8CCB8]">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2 text-xs flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-[#2B231D]">{log.action}</span>{' '}
                    <span className="text-[#5E5146]">{log.details}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#8A7B6D] shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
