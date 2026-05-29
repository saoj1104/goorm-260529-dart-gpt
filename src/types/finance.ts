export interface CompanyFinance {
  corpCode: string;
  corpName: string;
  stockCode: string;
  revenue: number;
  operatingProfit: number;
  netIncome: number;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
}

export interface GPTAnalysis {
  growthComparison: string;
  stabilityComparison: string;
  investmentOpinion: string;
  metrics: {
    roe: { [key: string]: number };
    per: { [key: string]: number };
  };
}

export interface SelectedCompany {
  corpCode: string;
  corpName: string;
  stockCode: string;
}

export interface CorpSearchResult {
  corpCode: string;
  corpName: string;
  stockCode: string;
}

export interface CompareResponse {
  companies: CompanyFinance[];
  analysis: GPTAnalysis | null;
  bsnsYear: string;
  gptWarning?: string;
}
