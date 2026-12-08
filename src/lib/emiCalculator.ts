export interface EmiPreviewRow {
  installmentNumber: number;
  dueDate: string;
  openingPrincipal: number;
  interestComponent: number;
  principalComponent: number;
  totalInstallment: number;
  remainingPrincipal: number;
}

export interface EmiPreviewResult {
  projectValue: number;
  advancePayment: number;
  principal: number;
  monthlyInterestRatePercent: number;
  installmentsCount: number;
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  totalProjectCostWithInterest: number;
  schedule: EmiPreviewRow[];
}

function roundMoney(v: number): number {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

export function previewReducingBalanceEmi(params: {
  projectValue: number;
  advancePayment: number;
  monthlyInterestRatePercent: number;
  installmentsCount: number;
  firstInstallmentDate?: string;
  monthlyDueDay?: number;
}): EmiPreviewResult {
  const projectValue = roundMoney(Math.max(0, params.projectValue));
  const advancePayment = roundMoney(Math.min(projectValue, Math.max(0, params.advancePayment)));
  const principal = roundMoney(Math.max(0, projectValue - advancePayment));
  const n = Math.max(1, Math.min(60, Math.round(params.installmentsCount || 6)));
  const ratePct = Math.max(0, params.monthlyInterestRatePercent);
  const r = ratePct / 100;

  let monthlyEmi = 0;
  if (principal > 0) {
    if (r === 0) {
      monthlyEmi = roundMoney(principal / n);
    } else {
      const f = Math.pow(1 + r, n);
      monthlyEmi = roundMoney((principal * r * f) / (f - 1));
    }
  }

  const baseDate = params.firstInstallmentDate
    ? new Date(`${params.firstInstallmentDate}T00:00:00Z`)
    : new Date();
  const dueDay = params.monthlyDueDay || 5;

  const schedule: EmiPreviewRow[] = [];
  let openingPrincipal = principal;
  let totalInterest = 0;
  let totalRepayment = 0;

  for (let i = 1; i <= n; i++) {
    const y = baseDate.getUTCFullYear();
    const m = baseDate.getUTCMonth() + (i - 1);
    const maxDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const dueDate = new Date(Date.UTC(y, m, Math.min(dueDay, maxDay))).toISOString().slice(0, 10);

    const interestComponent = roundMoney(openingPrincipal * r);
    let principalComponent = roundMoney(monthlyEmi - interestComponent);
    let totalInstallment = monthlyEmi;

    if (i === n || principalComponent > openingPrincipal) {
      principalComponent = roundMoney(openingPrincipal);
      totalInstallment = roundMoney(principalComponent + interestComponent);
    }

    const remainingPrincipal = roundMoney(Math.max(0, openingPrincipal - principalComponent));
    totalInterest = roundMoney(totalInterest + interestComponent);
    totalRepayment = roundMoney(totalRepayment + totalInstallment);

    schedule.push({
      installmentNumber: i,
      dueDate,
      openingPrincipal,
      interestComponent,
      principalComponent,
      totalInstallment,
      remainingPrincipal,
    });
    openingPrincipal = remainingPrincipal;
  }

  return {
    projectValue,
    advancePayment,
    principal,
    monthlyInterestRatePercent: ratePct,
    installmentsCount: n,
    monthlyEmi,
    totalInterest,
    totalRepayment,
    totalProjectCostWithInterest: roundMoney(advancePayment + totalRepayment),
    schedule,
  };
}
