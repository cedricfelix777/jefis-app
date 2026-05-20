import { CashFlow } from './types/investment';

/**
 * @fileOverview High-precision financial formulas for Investment Appraisal.
 * NPV = SUM(Cash Flow / (1 + r)^t) - Initial Investment
 */
export function calculateNPV(initialInvestment: number, discountRate: number, cashFlows: CashFlow[]): number {
  const r = discountRate / 100;
  const pvOfCashFlows = cashFlows.reduce((sum, cf) => {
    return sum + cf.amount / Math.pow(1 + r, cf.year);
  }, 0);
  return pvOfCashFlows - initialInvestment;
}

/**
 * IRR = Rate where NPV = 0
 * Using iterative bisection method for high stability.
 */
export function calculateIRR(initialInvestment: number, cashFlows: CashFlow[]): number {
  let low = -1.0;
  let high = 1.0;
  let iterations = 0;
  const maxIterations = 100;
  const precision = 0.00001;

  while (iterations < maxIterations) {
    const mid = (low + high) / 2;
    const npv = calculateNPV(initialInvestment, mid * 100, cashFlows);

    if (Math.abs(npv) < precision) return mid * 100;

    if (npv > 0) low = mid;
    else high = mid;

    iterations++;
  }
  return low * 100;
}

/**
 * Payback Period = Year before full recovery + (Unrecovered amount / Cash flow in next year)
 */
export function calculatePaybackPeriod(initialInvestment: number, cashFlows: CashFlow[]): number {
  let cumulative = 0;
  for (let i = 0; i < cashFlows.length; i++) {
    const prevCumulative = cumulative;
    cumulative += cashFlows[i].amount;
    
    if (cumulative >= initialInvestment) {
      const yearBefore = cashFlows[i].year - 1;
      const unrecovered = initialInvestment - prevCumulative;
      // If cash flow in that year is 0, we treat it as infinite payback for that segment
      if (cashFlows[i].amount === 0) return -1;
      return yearBefore + (unrecovered / cashFlows[i].amount);
    }
  }
  return -1; // Project never pays back
}

/**
 * PI = PV of Future Cash Flows / Initial Investment
 */
export function calculatePI(initialInvestment: number, discountRate: number, cashFlows: CashFlow[]): number {
  const r = discountRate / 100;
  const pvOfCashFlows = cashFlows.reduce((sum, cf) => {
    return sum + cf.amount / Math.pow(1 + r, cf.year);
  }, 0);
  return initialInvestment === 0 ? 0 : pvOfCashFlows / initialInvestment;
}

/**
 * Manual Interpretation Engine
 * Provides deterministic comments based on calculation results.
 */
export function getManualSuggestions(results: { npv: number; irr: number; pi: number; payback: number }, discountRate: number): string[] {
    const suggestions: string[] = [];
    
    if (results.npv > 0) suggestions.push("NPV is positive, investment increases wealth. ✅");
    else if (results.npv < 0) suggestions.push("NPV is negative, investment may destroy value. ❌");
    else suggestions.push("NPV is zero, project is at break-even.");
    
    if (results.irr > discountRate) suggestions.push("IRR exceeds hurdle rate, recommend accept based on return. ✨");
    else if (results.irr < discountRate) suggestions.push("IRR is below hurdle rate, review risk premium. ⚠️");

    if (results.pi > 1) suggestions.push("PI > 1, good capital efficiency relative to investment cost.");
    else if (results.pi < 1) suggestions.push("PI < 1, poor capital allocation efficiency.");

    if (results.payback > 0 && results.payback <= 3) suggestions.push("Payback period within acceptable short-term range.");
    else if (results.payback > 3) suggestions.push("Extended payback period, liquidity risk potential.");
    else if (results.payback === -1) suggestions.push("Investment is not recovered within the projected timeline.");

    return suggestions;
}
