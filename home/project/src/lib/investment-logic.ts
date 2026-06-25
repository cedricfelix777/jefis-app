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
 * Provides deterministic comments based on calculation results with high-fidelity weight.
 */
export function getManualSuggestions(results: { npv: number; irr: number; pi: number; payback: number }, discountRate: number): string[] {
    const suggestions: string[] = [];
    
    if (results.npv > 0) {
        suggestions.push("POSITIVE WEALTH CREATION: This project generates significant value beyond your target hurdle rate, effectively increasing your business's net worth today. ✅");
    } else if (results.npv < 0) {
        suggestions.push("VALUE EROSION DETECTED: The projected inflows fail to cover the cost of capital. Executing this project may destroy net wealth unless there are critical non-financial strategic benefits. ❌");
    } else {
        suggestions.push("BREAK-EVEN NODE: The project returns exactly what is required to cover the cost of capital. Financial growth is neutral.");
    }
    
    if (results.irr > discountRate) {
        suggestions.push(`SUPERIOR YIELD: The internal rate of return (${results.irr.toFixed(1)}%) is higher than your hurdle rate (${discountRate}%). This project out-performs alternative investments like bank interest or fixed deposits. ✨`);
    } else if (results.irr < discountRate) {
        suggestions.push(`INSUFFICIENT MARGIN: An IRR of ${results.irr.toFixed(1)}% is below your required threshold. The risk taken is not adequately compensated by the projected annual yield. ⚠️`);
    }

    if (results.pi >= 1.2) {
        suggestions.push("HIGH CAPITAL EFFICIENCY: With a PI of " + results.pi.toFixed(2) + ", this project is a strong candidate for capital allocation, returning high value for every shilling invested. 🚀");
    } else if (results.pi >= 1) {
        suggestions.push("EFFICIENT ALLOCATION: The project is creating more value than it costs. It is an efficient use of limited capital resources.");
    } else {
        suggestions.push("INEFFICIENT INVESTMENT: The project costs more than the value it creates in present terms. Strategic rejection is recommended.");
    }

    if (results.payback > 0 && results.payback <= 3) {
        suggestions.push("OPTIMAL LIQUIDITY: The initial investment is recovered within " + results.payback.toFixed(1) + " years, minimizing long-term exposure to market volatility and currency risk.");
    } else if (results.payback > 3) {
        suggestions.push("EXTENDED CASH LOCK-UP: A break-even period of " + results.payback.toFixed(1) + " years increases liquidity risk. Ensure your business can sustain this capital tie-up without impacting daily operations. ⏳");
    } else if (results.payback === -1) {
        suggestions.push("NEGATIVE RECOVERY NODE: The project does not break even within the defined timeline. This indicates a high probability of permanent capital loss. 🚨");
    }

    return suggestions;
}
