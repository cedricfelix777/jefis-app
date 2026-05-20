export type RiskLevel = 'Low' | 'Medium' | 'High';
export type Recommendation = 'Accept' | 'Reject' | 'Review';
export type AnalysisCategory = 'NPV' | 'IRR' | 'Payback' | 'PI' | 'Overall';

export interface CashFlow {
  year: number;
  amount: number;
}

export interface InvestmentAppraisal {
  id: string;
  userId: string;
  title: string;
  initialInvestment: number;
  discountRate: number;
  period: number;
  cashFlows: CashFlow[];
  results: {
    npv: number;
    irr: number;
    payback: number;
    pi: number;
    decision: 'Accept' | 'Reject';
    interpretations: string[];
  };
  createdAt: any;
  imported?: boolean;
}

export interface InvestmentComment {
  id: string;
  appraisalId: string;
  userId: string;
  userName: string;
  text: string;
  category: AnalysisCategory;
  risk: RiskLevel;
  recommendation: Recommendation;
  timestamp: any;
}
