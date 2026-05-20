
import { CashFlow } from './types/investment';

/**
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
 * Using simple bisection method for stability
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
      return yearBefore + (unrecovered / cashFlows[i].amount);
    }
  }
  return -1; // Never pays back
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

export function getManualSuggestion(results: any): string {
    if (results.npv > 0) return "NPV is positive, investment increases wealth.";
    if (results.npv < 0) return "NPV is negative, investment may destroy value.";
    if (results.profitabilityIndex > 1) return "PI > 1, good capital efficiency.";
    if (results.paybackPeriod > 0 && results.paybackPeriod < 3) return "Payback period within acceptable range.";
    return "Result suggests further review of the risk factors.";
}
