import { CashFlow } from './types/investment';

/**
 * @fileOverview High-precision PURE client-side financial formulas.
 * All functions are deterministic and intended for zero-compute execution in the browser.
 */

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
 * Uses iterative bisection method for high stability in browser memory.
 */
export function calculateIRR(initialInvestment: number, cashFlows: CashFlow[]): number {
  let low = -1.0;
  let high = 1.0;
  let iterations = 0;
  const maxIterations = 50; // Optimized for browser performance
  const precision = 0.0001;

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
      if (cashFlows[i].amount === 0) return -1;
      return yearBefore + (unrecovered / cashFlows[i].amount);
    }
  }
  return -1; // Negative recovery node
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
 * Provides deterministic comments based on pure result thresholds.
 */
export function getManualSuggestions(results: { npv: number; irr: number; pi: number; payback: number }, discountRate: number): string[] {
    const suggestions: string[] = [];
    
    if (results.npv > 0) {
        suggestions.push("POSITIVE WEALTH CREATION: This project generates significant value beyond your target hurdle rate. ✅");
    } else if (results.npv < 0) {
        suggestions.push("VALUE EROSION DETECTED: The projected inflows fail to cover the cost of capital. ❌");
    }
    
    if (results.irr > discountRate) {
        suggestions.push(`SUPERIOR YIELD: The yield (${results.irr.toFixed(1)}%) is higher than alternative bank deposits. ✨`);
    }

    if (results.pi >= 1.2) {
        suggestions.push("HIGH CAPITAL EFFICIENCY: Strong candidate for capital allocation. 🚀");
    }

    return suggestions;
}
