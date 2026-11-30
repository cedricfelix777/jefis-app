
import { CashFlow } from './types/investment';

/**
 * @fileOverview High-precision PURE client-side financial formulas.
 * All functions are deterministic and intended for zero-compute execution in the browser.
 */

export function calculateNPV(initialInvestment: number, discountRate: number, cashFlows: CashFlow[]): number {
  const r = discountRate / 100;
  const pvOfCashFlows = cashFlows.reduce((sum, cf) => {
    return sum + cf.amount / Math.pow(1 + r, cf.year);
  }, 0);
  return pvOfCashFlows - initialInvestment;
}

export function calculateIRR(initialInvestment: number, cashFlows: CashFlow[]): number {
  let low = -1.0;
  let high = 2.0;
  let iterations = 0;
  const maxIterations = 50;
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
  return -1;
}

export function calculatePI(initialInvestment: number, discountRate: number, cashFlows: CashFlow[]): number {
  const r = discountRate / 100;
  const pvOfCashFlows = cashFlows.reduce((sum, cf) => {
    return sum + cf.amount / Math.pow(1 + r, cf.year);
  }, 0);
  return initialInvestment === 0 ? 0 : pvOfCashFlows / initialInvestment;
}

export function getManualSuggestions(results: { npv: number; irr: number; pi: number; payback: number }, discountRate: number): string[] {
    const suggestions: string[] = [];
    
    if (results.npv > 0) {
        suggestions.push("Wealth Created! This project adds net value to your node. ✅");
    } else {
        suggestions.push("Value Erosion: Capital cost exceeds projected inflows. ❌");
    }
    
    if (results.irr > discountRate) {
        suggestions.push(`High yield detected! Your ${results.irr.toFixed(1)}% yield beats the target. ✨`);
    }

    if (results.pi >= 1.2) {
        suggestions.push("Efficient node! Strong ROI per shilling invested. 🚀");
    }

    return suggestions;
}
