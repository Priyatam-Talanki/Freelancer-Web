import React from 'react';
import { Download, FileText } from 'lucide-react';
import { AdminBootstrapData } from '../types';
import { downloadCsv, formatMoney, openPrintableDocument } from '../api';

export interface AnalyticsModuleProps {
  view: 'analytics-business' | 'analytics-clients' | 'analytics-projects';
  data: AdminBootstrapData;
}

export const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({ view, data }) => {
  const { summary, analytics, projectLedgers } = data;
  const cur = summary.currency;

  const exportCsvReport = () => {
    downloadCsv(
      'orion-analytics-monthly.csv',
      ['Month', 'Verified Revenue', 'Expenses', 'Net Profit'],
      analytics.monthlySeries.map((m) => [m.month, m.revenue, m.expenses, m.profit])
    );
  };

  const exportPdfReport = () => {
    openPrintableDocument(
      'Orion-Business-Report',
      `<div class="card">
        <div class="header">
          <div><h1>${data.settings.studioName} — Business Analytics Report</h1>
          <div class="mono">Generated ${new Date().toLocaleString()}</div></div>
        </div>
        <table>
          <thead><tr><th>Metric</th><th style="text-align:right">Actual Value</th></tr></thead>
          <tbody>
            <tr><td>Verified Revenue Collected</td><td style="text-align:right">${formatMoney(summary.totalRevenueCollected, cur)}</td></tr>
            <tr><td>Annual Revenue</td><td style="text-align:right">${formatMoney(summary.annualRevenue, cur)}</td></tr>
            <tr><td>Total Expenses</td><td style="text-align:right">${formatMoney(summary.totalExpenses, cur)}</td></tr>
            <tr><td>Outstanding Receivables</td><td style="text-align:right">${formatMoney(summary.outstandingReceivables, cur)}</td></tr>
            <tr><td>Net Cash Movement</td><td style="text-align:right" class="total">${formatMoney(summary.netCashMovement, cur)}</td></tr>
            <tr><td>Lead Conversion Rate</td><td style="text-align:right">${summary.conversionRate}%</td></tr>
          </tbody>
        </table>
      </div>`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">
            {view === 'analytics-business'
              ? 'Business Analytics'
              : view === 'analytics-clients'
                ? 'Client & Lead Analytics'
                : 'Project Profitability Analytics'}
          </h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            100% real-time database metrics with CSV and PDF export.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsvReport}
            className="btn-workshop-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={exportPdfReport}
            className="btn-workshop-primary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Business Revenue & Expenses */}
      {view === 'analytics-business' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Monthly Revenue vs Expenses</h2>
            {analytics.monthlySeries.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No verified payments or expenses recorded yet.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#D8CCB8] font-mono text-[#8A7B6D]">
                    <th className="py-2">Month</th>
                    <th className="py-2">Revenue</th>
                    <th className="py-2">Expenses</th>
                    <th className="py-2">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#E3D7C3]">
                  {analytics.monthlySeries.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2 font-mono">{m.month}</td>
                      <td className="py-2 font-mono text-[#2F5233]">{formatMoney(m.revenue, cur)}</td>
                      <td className="py-2 font-mono text-[#863A1F]">{formatMoney(m.expenses, cur)}</td>
                      <td className="py-2 font-mono font-bold text-[#2B231D]">{formatMoney(m.profit, cur)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Expenses by Category</h2>
            {analytics.expensesByCategory.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No expenses logged yet.</p>
            ) : (
              <div className="space-y-2">
                {analytics.expensesByCategory.map((e) => (
                  <div key={e.category} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#F6F1E7]">
                    <span className="font-semibold text-[#2B231D]">{e.category}</span>
                    <span className="font-mono font-bold text-[#863A1F]">{formatMoney(e.amount, cur)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Client & Lead Analytics */}
      {view === 'analytics-clients' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Country-Wise Client Distribution</h2>
            {analytics.clientsByCountry.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No clients recorded yet.</p>
            ) : (
              analytics.clientsByCountry.map((c) => (
                <div key={c.country} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#F6F1E7]">
                  <span className="font-semibold text-[#2B231D]">{c.country}</span>
                  <span className="font-mono font-bold text-[#A64B2A]">{c.count} client(s)</span>
                </div>
              ))
            )}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">
              Lead Conversion Pipeline ({summary.conversionRate}% converted)
            </h2>
            {analytics.leadPipeline.map((p) => (
              <div key={p.stage} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#F6F1E7]">
                <span className="font-semibold text-[#2B231D]">{p.stage}</span>
                <span className="font-mono font-bold text-[#2B231D]">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Project & Service Profitability */}
      {view === 'analytics-projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Most Profitable Services</h2>
            {analytics.serviceProfitability.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No project data yet.</p>
            ) : (
              analytics.serviceProfitability.map((s) => (
                <div key={s.category} className="p-3 rounded-xl bg-[#F6F1E7] flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-[#2B231D]">{s.category}</strong>
                    <p className="font-mono text-[10px] text-[#5E5146]">{s.projects} project(s)</p>
                  </div>
                  <strong className="font-mono text-[#2F5233]">{formatMoney(s.profit, cur)}</strong>
                </div>
              ))
            )}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">Project-Wise Margin Breakdown</h2>
            {projectLedgers.length === 0 ? (
              <p className="text-xs text-[#8A7B6D]">No projects yet.</p>
            ) : (
              projectLedgers.map((l) => (
                <div key={l.projectId} className="p-3 rounded-xl bg-[#F6F1E7] flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-[#2B231D]">{l.projectTitle}</strong>
                    <p className="font-mono text-[10px] text-[#5E5146]">Margin: {l.marginPercent}%</p>
                  </div>
                  <strong className="font-mono text-[#2F5233]">{formatMoney(l.grossMargin, l.currency)}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
