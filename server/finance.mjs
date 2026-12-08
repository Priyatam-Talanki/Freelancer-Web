/**
 * Server-side Financial Integrity & Analytics Engine for Orion.
 * - Uses ONLY actual database records (zero fabricated numbers).
 * - Only `Verified` payments count toward collected revenue & reduce outstanding balances.
 * - Project operational expenses are strictly separated from client payment balances.
 * - Precise integer-paise/cent rounding avoids floating-point drift.
 */

function toMoney(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

function getMonthKey(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function computeProjectLedgers(db) {
  const clientMap = new Map(db.clients.map((c) => [c.id, c]));

  return db.projects.map((project) => {
    const projectPayments = db.payments.filter((p) => p.projectId === project.id);
    const projectExpenses = db.expenses.filter((e) => e.projectId === project.id);

    const originalQuotation = toMoney(project.quotationAmount);
    const approvedChangeOrders = toMoney(project.approvedChangeOrders);
    const credits = toMoney(project.credits);
    const invoicedTotal = toMoney(Math.max(0, originalQuotation + approvedChangeOrders - credits));

    let advancePayments = 0;
    let milestonePayments = 0;
    let finalPayments = 0;
    let verifiedReceived = 0;
    let pendingVerification = 0;
    let refunds = 0;

    for (const pay of projectPayments) {
      const amt = toMoney(pay.amount);
      if (pay.status === 'Verified') {
        if (pay.paymentKind === 'refund') {
          refunds = toMoney(refunds + amt);
        } else {
          verifiedReceived = toMoney(verifiedReceived + amt);
          if (pay.paymentKind === 'advance') advancePayments = toMoney(advancePayments + amt);
          else if (pay.paymentKind === 'milestone') milestonePayments = toMoney(milestonePayments + amt);
          else if (pay.paymentKind === 'final') finalPayments = toMoney(finalPayments + amt);
        }
      } else if (pay.status === 'Pending Verification') {
        pendingVerification = toMoney(pendingVerification + amt);
      } else if (pay.status === 'Refunded') {
        refunds = toMoney(refunds + amt);
      }
    }

    const netCollected = toMoney(Math.max(0, verifiedReceived - refunds));
    const outstandingBalance =
      project.status === 'Cancelled'
        ? 0
        : toMoney(Math.max(0, invoicedTotal - netCollected));

    // Operational expenses are strictly separate from client balance!
    const operationalExpenses = toMoney(
      projectExpenses.reduce((sum, exp) => sum + toMoney(exp.amount), 0)
    );
    const grossMargin = toMoney(netCollected - operationalExpenses);
    const marginPercent =
      netCollected > 0 ? Math.round((grossMargin / netCollected) * 1000) / 10 : 0;

    const client = clientMap.get(project.clientId);

    return {
      projectId: project.id,
      projectTitle: project.title,
      clientId: project.clientId,
      clientName: client?.name || 'Unassigned',
      category: project.category,
      status: project.status,
      currency: project.currency || db.settings.defaultCurrency || 'INR',
      originalQuotation,
      approvedChangeOrders,
      credits,
      invoicedTotal,
      advancePayments,
      milestonePayments,
      finalPayments,
      verifiedReceived,
      pendingVerification,
      refunds,
      netCollected,
      outstandingBalance,
      operationalExpenses,
      grossMargin,
      marginPercent,
    };
  });
}

export function computeBusinessSummary(db, projectLedgers) {
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentYear = String(now.getFullYear());

  let totalRevenueCollected = 0;
  let totalRefunded = 0;
  let pendingPaymentVerification = 0;
  let advancePaymentsTotal = 0;
  let finalPaymentsTotal = 0;
  let monthlyRevenue = 0;
  let annualRevenue = 0;

  for (const pay of db.payments) {
    const amt = toMoney(pay.amount);
    const mKey = getMonthKey(pay.date || pay.createdAt);

    if (pay.status === 'Verified') {
      if (pay.paymentKind === 'refund') {
        totalRefunded = toMoney(totalRefunded + amt);
      } else {
        totalRevenueCollected = toMoney(totalRevenueCollected + amt);
        if (pay.paymentKind === 'advance') advancePaymentsTotal = toMoney(advancePaymentsTotal + amt);
        if (pay.paymentKind === 'final') finalPaymentsTotal = toMoney(finalPaymentsTotal + amt);
        if (mKey === currentMonthKey) monthlyRevenue = toMoney(monthlyRevenue + amt);
        if (mKey.startsWith(currentYear)) annualRevenue = toMoney(annualRevenue + amt);
      }
    } else if (pay.status === 'Pending Verification') {
      pendingPaymentVerification = toMoney(pendingPaymentVerification + amt);
    } else if (pay.status === 'Refunded') {
      totalRefunded = toMoney(totalRefunded + amt);
    }
  }

  const netRevenueCollected = toMoney(Math.max(0, totalRevenueCollected - totalRefunded));

  let totalExpenses = 0;
  let totalProjectExpenses = 0;
  let generalStudioExpenses = 0;
  let monthlyExpenses = 0;

  for (const exp of db.expenses) {
    const amt = toMoney(exp.amount);
    totalExpenses = toMoney(totalExpenses + amt);
    if (exp.projectId) {
      totalProjectExpenses = toMoney(totalProjectExpenses + amt);
    } else {
      generalStudioExpenses = toMoney(generalStudioExpenses + amt);
    }
    if (getMonthKey(exp.date || exp.createdAt) === currentMonthKey) {
      monthlyExpenses = toMoney(monthlyExpenses + amt);
    }
  }

  const outstandingReceivables = toMoney(
    projectLedgers.reduce((sum, l) => sum + toMoney(l.outstandingBalance), 0)
  );

  const activeStatuses = new Set(['Confirmed', 'In Progress', 'Under Review', 'Awaiting Advance']);
  const activeProjects = db.projects.filter((p) => activeStatuses.has(p.status)).length;
  const completedProjects = db.projects.filter((p) => p.status === 'Completed').length;
  const newEnquiries = db.leads.filter((l) => l.stage === 'New').length;
  const convertedLeads = db.leads.filter((l) => l.stage === 'Converted').length;
  const conversionRate =
    db.leads.length > 0 ? Math.round((convertedLeads / db.leads.length) * 1000) / 10 : 0;

  const monthlyProfit = toMoney(monthlyRevenue - monthlyExpenses);
  const netCashMovement = toMoney(netRevenueCollected - totalExpenses);

  return {
    currency: db.settings.defaultCurrency || 'INR',
    totalRevenueCollected: netRevenueCollected,
    grossVerifiedPayments: totalRevenueCollected,
    totalRefunded,
    pendingPaymentVerification,
    outstandingReceivables,
    advancePaymentsTotal,
    finalPaymentsTotal,
    totalExpenses,
    totalProjectExpenses,
    generalStudioExpenses,
    monthlyRevenue,
    annualRevenue,
    monthlyExpenses,
    monthlyProfit,
    netCashMovement,
    activeProjects,
    completedProjects,
    totalProjects: db.projects.length,
    totalClients: db.clients.length,
    totalLeads: db.leads.length,
    newEnquiries,
    convertedLeads,
    conversionRate,
  };
}

export function computeAnalytics(db, projectLedgers) {
  // Monthly cashflow breakdown (last 6 months + any months present in data)
  const monthMap = new Map();
  const ensureMonth = (key) => {
    if (!monthMap.has(key)) {
      monthMap.set(key, { month: key, revenue: 0, expenses: 0, profit: 0 });
    }
    return monthMap.get(key);
  };

  for (const pay of db.payments) {
    if (pay.status !== 'Verified' || pay.paymentKind === 'refund') continue;
    const key = getMonthKey(pay.date || pay.createdAt);
    if (key === 'Unknown') continue;
    const m = ensureMonth(key);
    m.revenue = toMoney(m.revenue + toMoney(pay.amount));
  }

  for (const exp of db.expenses) {
    const key = getMonthKey(exp.date || exp.createdAt);
    if (key === 'Unknown') continue;
    const m = ensureMonth(key);
    m.expenses = toMoney(m.expenses + toMoney(exp.amount));
  }

  const monthlySeries = Array.from(monthMap.values())
    .map((m) => ({ ...m, profit: toMoney(m.revenue - m.expenses) }))
    .sort((a, b) => a.month.localeCompare(b.month));

  // Country-wise client distribution
  const countryMap = new Map();
  for (const client of db.clients) {
    const country = (client.country || 'Unspecified').trim() || 'Unspecified';
    countryMap.set(country, (countryMap.get(country) || 0) + 1);
  }
  const clientsByCountry = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count);

  // Most profitable services / categories
  const serviceMap = new Map();
  for (const ledger of projectLedgers) {
    const cat = ledger.category || 'Uncategorized';
    const cur = serviceMap.get(cat) || { category: cat, projects: 0, revenue: 0, expenses: 0, profit: 0 };
    cur.projects += 1;
    cur.revenue = toMoney(cur.revenue + ledger.netCollected);
    cur.expenses = toMoney(cur.expenses + ledger.operationalExpenses);
    cur.profit = toMoney(cur.revenue - cur.expenses);
    serviceMap.set(cat, cur);
  }
  const serviceProfitability = Array.from(serviceMap.values()).sort((a, b) => b.profit - a.profit);

  // Lead pipeline breakdown
  const pipelineStages = ['New', 'Contacted', 'Interested', 'Meeting', 'Quotation Sent', 'Converted', 'Lost'];
  const leadPipeline = pipelineStages.map((stage) => ({
    stage,
    count: db.leads.filter((l) => l.stage === stage).length,
  }));

  // Expense breakdown by category
  const expenseCatMap = new Map();
  for (const exp of db.expenses) {
    const cat = exp.category || 'Other';
    expenseCatMap.set(cat, toMoney((expenseCatMap.get(cat) || 0) + toMoney(exp.amount)));
  }
  const expensesByCategory = Array.from(expenseCatMap.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    monthlySeries,
    clientsByCountry,
    serviceProfitability,
    leadPipeline,
    expensesByCategory,
  };
}
