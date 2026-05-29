import { create } from 'zustand';
import { compareCompanies, searchCorps } from '../api/client';
import type {
  CompanyFinance,
  CorpSearchResult,
  GPTAnalysis,
  SelectedCompany,
} from '../types/finance';

const MAX_COMPANIES = 3;

interface FinanceState {
  selected: SelectedCompany[];
  finances: CompanyFinance[];
  analysis: GPTAnalysis | null;
  bsnsYear: string;
  loading: boolean;
  error: string | null;
  searchResults: CorpSearchResult[];
  searching: boolean;
  setBsnsYear: (year: string) => void;
  addCompany: (company: SelectedCompany) => void;
  removeCompany: (corpCode: string) => void;
  clearAnalysis: () => void;
  searchCompanies: (query: string) => Promise<void>;
  runCompare: () => Promise<void>;
}

const defaultYear = String(new Date().getFullYear() - 1);

export const useFinanceStore = create<FinanceState>((set, get) => ({
  selected: [],
  finances: [],
  analysis: null,
  bsnsYear: defaultYear,
  loading: false,
  error: null,
  searchResults: [],
  searching: false,

  setBsnsYear: (year) => set({ bsnsYear: year }),

  addCompany: (company) => {
    const { selected } = get();
    if (selected.length >= MAX_COMPANIES) return;
    if (selected.some((c) => c.corpCode === company.corpCode)) return;
    set({ selected: [...selected, company], analysis: null, finances: [], error: null });
  },

  removeCompany: (corpCode) => {
    set((s) => ({
      selected: s.selected.filter((c) => c.corpCode !== corpCode),
      analysis: null,
      finances: [],
    }));
  },

  clearAnalysis: () => set({ analysis: null, finances: [], error: null }),

  searchCompanies: async (query) => {
    const q = query.trim();
    if (q.length < 1) {
      set({ searchResults: [] });
      return;
    }
    set({ searching: true, error: null });
    try {
      const results = await searchCorps(q);
      set({ searchResults: results });
    } catch (e) {
      set({
        searchResults: [],
        error: e instanceof Error ? e.message : '검색 오류',
      });
    } finally {
      set({ searching: false });
    }
  },

  runCompare: async () => {
    const { selected, bsnsYear } = get();
    if (selected.length < 2) {
      set({ error: '비교하려면 최소 2개 기업을 선택하세요.' });
      return;
    }
    set({ loading: true, error: null });
    try {
      const data = await compareCompanies(
        selected.map((c) => c.corpCode),
        bsnsYear,
      );
      set({
        finances: data.companies,
        analysis: data.analysis,
        bsnsYear: data.bsnsYear,
        error: data.gptWarning ?? null,
      });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : '분석 오류',
        finances: [],
        analysis: null,
      });
    } finally {
      set({ loading: false });
    }
  },
}));
