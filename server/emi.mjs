/**
 * Reducing-balance EMI calculation & project progress utilities for Orion.
 *
 * Default monthly interest rate: 2% = 0.02
 * Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 */

export function toMoney(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

export function addMonthsToIsoDate(isoDate, monthsToAdd, dueDay) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00Z`) : new Date();
  if (Number.isNaN(base.getTime())) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthsToAdd, dueDay || 5))
      .toISOString()
      .slice(0, 10);
  }
  const targetYear = base.getUTCFullYear();
  const targetMonth = base.getUTCMonth() + monthsToAdd;
  const maxDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const day = Math.min(Math.max(1, Number(dueDay) || base.getUTCDate()), maxDay);
  return new Date(Date.UTC(targetYear, targetMonth, day)).toISOString().slice(0, 10);
}

/**
 * Generates a reducing-balance EMI summary & full installment schedule.
 * Final installment absorbs any rounding difference so closing principal is exactly 0.00.
 */
export function calculateEmiSchedule({
  projectValue,
  advancePayment = 0,
  monthlyInterestRatePercent = 2,
  installmentsCount = 6,
  firstInstallmentDate = '',
  monthlyDueDay = 5,
  existingSchedule = [],
}) {
  const totalValue = toMoney(Math.max(0, projectValue));
  const advance = toMoney(Math.min(totalValue, Math.max(0, advancePayment)));
  const principal = toMoney(Math.max(0, totalValue - advance));
  const n = Math.max(1, Math.min(60, Math.round(Number(installmentsCount) || 6)));
  const ratePct = Math.max(0, Number(monthlyInterestRatePercent) || 0);
  const r = ratePct / 100;

  let monthlyEmi = 0;
  if (principal > 0) {
    if (r === 0) {
      monthlyEmi = toMoney(principal / n);
    } else {
      const factor = Math.pow(1 + r, n);
      monthlyEmi = toMoney((principal * r * factor) / (factor - 1));
    }
  }

  const existingByNum = new Map(
    (Array.isArray(existingSchedule) ? existingSchedule : []).map((row) => [
      row.installmentNumber,
      row,
    ])
  );

  const schedule = [];
  let openingPrincipal = principal;
  let totalInterest = 0;
  let totalRepayment = 0;
  const startIso = firstInstallmentDate || new Date().toISOString().slice(0, 10);
  const todayIso = new Date().toISOString().slice(0, 10);

  for (let i = 1; i <= n; i++) {
    const dueDate = addMonthsToIsoDate(startIso, i - 1, monthlyDueDay);
    const interestComponent = toMoney(openingPrincipal * r);
    let principalComponent = toMoney(monthlyEmi - interestComponent);
    let totalInstallment = monthlyEmi;

    // Final installment reconciles any rounding difference
    if (i === n || principalComponent > openingPrincipal) {
      principalComponent = toMoney(openingPrincipal);
      totalInstallment = toMoney(principalComponent + interestComponent);
    }

    const remainingPrincipal = toMoney(Math.max(0, openingPrincipal - principalComponent));
    totalInterest = toMoney(totalInterest + interestComponent);
    totalRepayment = toMoney(totalRepayment + totalInstallment);

    const prev = existingByNum.get(i);
    let status = prev?.status || 'Upcoming';
    if (status === 'Upcoming' && dueDate <= todayIso) {
      status = 'Due';
    }

    schedule.push({
      installmentNumber: i,
      dueDate,
      openingPrincipal,
      interestComponent,
      principalComponent,
      totalInstallment,
      remainingPrincipal,
      paidAmount: toMoney(prev?.paidAmount || 0),
      invoiceId: prev?.invoiceId || '',
      status,
    });

    openingPrincipal = remainingPrincipal;
  }

  const totalProjectCostWithInterest = toMoney(advance + totalRepayment);

  return {
    projectValue: totalValue,
    advancePayment: advance,
    principal,
    monthlyInterestRatePercent: ratePct,
    installmentsCount: n,
    monthlyEmi,
    totalInterest,
    totalRepayment,
    totalProjectCostWithInterest,
    schedule,
  };
}

/**
 * Default 14-stage Orion Project Development Lifecycle
 */
export const DEFAULT_DEVELOPMENT_STAGES = [
  { name: 'Project Initiation', weight: 5, description: 'Kickoff, portal access, and project charter confirmation.' },
  { name: 'Requirements Gathering', weight: 7, description: 'Collecting business goals, content, and functional requirements.' },
  { name: 'Planning and Architecture', weight: 8, description: 'Site map, database schema, and technical architecture blueprint.' },
  { name: 'UI/UX Design', weight: 10, description: 'Visual design system, wireframes, and responsive page mockups.' },
  { name: 'Design Approval', weight: 6, description: 'Client review and sign-off on visual designs before coding.', approvalRequired: true },
  { name: 'Frontend Development', weight: 15, description: 'Building responsive, accessible interfaces and interactions.' },
  { name: 'Backend Development', weight: 15, description: 'Implementing APIs, database models, authentication, and business logic.' },
  { name: 'Integration', weight: 8, description: 'Connecting frontend, backend, forms, and third-party services.' },
  { name: 'Testing and Quality Assurance', weight: 8, description: 'Cross-device testing, security checks, and performance tuning.' },
  { name: 'Client Review', weight: 6, description: 'Staging preview review by client for feedback and sign-off.', approvalRequired: true },
  { name: 'Final Revisions', weight: 4, description: 'Applying client review polish and final adjustments.' },
  { name: 'Deployment', weight: 4, description: 'Production deployment, domain DNS, SSL, and live verification.' },
  { name: 'Project Handover', weight: 2, description: 'Deliverables, credentials, documentation, and walkthrough.' },
  { name: 'Project Completed', weight: 2, description: 'Project closed and moved into 1-year technical support.' },
];

export function createDefaultStages() {
  return DEFAULT_DEVELOPMENT_STAGES.map((s, idx) => ({
    id: `stg_${idx + 1}_${Date.now().toString(36)}`,
    order: idx + 1,
    name: s.name,
    description: s.description,
    status: idx === 0 ? 'Active' : 'Upcoming',
    startDate: idx === 0 ? new Date().toISOString().slice(0, 10) : '',
    expectedEndDate: '',
    actualEndDate: '',
    internalNotes: '',
    clientUpdate: '',
    approvalRequired: Boolean(s.approvalRequired),
    approvalStatus: 'none',
    approvalNote: '',
    approvedBy: '',
    approvedAt: '',
    weight: s.weight,
  }));
}

/**
 * Calculates real project completion percentage from completed milestones or stage weights.
 * Never uses arbitrary manual numbers.
 */
export function computeProjectProgress(project) {
  const milestones = Array.isArray(project.milestones) ? project.milestones : [];
  if (milestones.length > 0) {
    const completed = milestones.filter((m) => m.status === 'Completed' || m.completed).length;
    return Math.round((completed / milestones.length) * 100);
  }

  const stages = Array.isArray(project.stages) ? project.stages : [];
  if (stages.length > 0) {
    const totalWeight = stages.reduce((sum, s) => sum + (Number(s.weight) || 1), 0);
    if (totalWeight <= 0) return 0;
    const completedWeight = stages
      .filter((s) => s.status === 'Completed')
      .reduce((sum, s) => sum + (Number(s.weight) || 1), 0);
    return Math.round((completedWeight / totalWeight) * 100);
  }

  return 0;
}
