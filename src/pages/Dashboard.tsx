import { AIReport } from '../components/AIReport';
import { CompanySelector } from '../components/CompanySelector';
import { FinancialTable } from '../components/FinancialTable';
import { Header } from '../components/Header';
import { useFinanceStore } from '../store/useFinanceStore';

export function Dashboard() {
  const { finances, analysis, loading } = useFinanceStore();

  return (
    <div className="min-h-screen bg-wsj-paper text-wsj-ink">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <Header />

        <div className="mt-8 space-y-8">
          <CompanySelector />
          <FinancialTable companies={finances} />
          <AIReport analysis={analysis} companies={finances} loading={loading} />
        </div>

        <footer className="mt-12 border-t border-wsj-rule pt-6 font-sans text-xs text-wsj-muted">
          <p>
            본 서비스는 투자 권유가 아닌 정보 제공 목적입니다. AI 분석 결과는
            참고용이며 투자 결정은 본인 책임입니다.
          </p>
        </footer>
      </div>
    </div>
  );
}
