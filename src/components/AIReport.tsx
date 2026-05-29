import type { CompanyFinance, GPTAnalysis } from '../types/finance';
import { formatPercent } from '../utils/formatter';

interface AIReportProps {
  analysis: GPTAnalysis | null;
  companies: CompanyFinance[];
  loading: boolean;
}

function OpinionBlock({ title, body }: { title: string; body: string }) {
  return (
    <article className="border-t border-wsj-rule pt-4 first:border-t-0 first:pt-0">
      <h3 className="font-serif text-lg font-bold text-wsj-ink">{title}</h3>
      <p className="mt-2 font-serif text-base leading-relaxed text-wsj-ink/90">
        {body}
      </p>
    </article>
  );
}

export function AIReport({ analysis, companies, loading }: AIReportProps) {
  if (loading) {
    return (
      <section className="border-2 border-wsj-ink bg-white p-6">
        <p className="font-serif text-lg italic text-wsj-muted">
          GPT가 재무 데이터를 분석하고 있습니다…
        </p>
      </section>
    );
  }

  if (!analysis) {
    return (
      <section className="border border-dashed border-wsj-rule bg-white/60 p-8">
        <h2 className="font-serif text-xl font-bold text-wsj-ink">AI 투자 평론</h2>
        <p className="mt-2 font-serif italic text-wsj-muted">
          비교 분석 완료 후 GPT 기반 투자 인사이트가 이 영역에 표시됩니다.
        </p>
      </section>
    );
  }

  return (
    <section className="border-2 border-wsj-ink bg-white">
      <div className="border-b border-wsj-ink bg-wsj-paper px-5 py-4">
        <h2 className="font-serif text-2xl font-bold text-wsj-ink">Opinion · AI Insight</h2>
        <p className="mt-1 font-sans text-xs uppercase tracking-widest text-wsj-muted">
          Powered by gpt-4o-mini · Structured JSON
        </p>
      </div>

      <div className="grid gap-0 md:grid-cols-[1fr_280px]">
        <div className="space-y-6 p-5">
          <OpinionBlock title="성장성 비교" body={analysis.growthComparison} />
          <OpinionBlock title="안정성 비교" body={analysis.stabilityComparison} />
          <OpinionBlock
            title="종합 투자 의견"
            body={analysis.investmentOpinion}
          />
        </div>

        <aside className="border-t border-wsj-ink bg-wsj-paper p-5 md:border-l md:border-t-0">
          <h3 className="font-serif text-lg font-bold text-wsj-ink">핵심 지표</h3>
          <div className="mt-4 space-y-4 font-sans text-sm">
            {companies.map((c) => {
              const name = c.corpName;
              const roe = analysis.metrics.roe[name];
              const per = analysis.metrics.per[name];
              return (
                <div key={c.corpCode} className="border-b border-wsj-rule pb-3 last:border-0">
                  <p className="font-serif font-semibold text-wsj-ink">{name}</p>
                  <dl className="mt-2 grid grid-cols-2 gap-1 text-wsj-muted">
                    <dt>ROE (AI)</dt>
                    <dd className="text-right font-medium text-wsj-ink">
                      {roe != null ? formatPercent(roe) : '—'}
                    </dd>
                    <dt>예측 PER (AI)</dt>
                    <dd className="text-right font-medium text-wsj-ink">
                      {per != null ? per.toFixed(1) : '—'}
                    </dd>
                  </dl>
                </div>
              );
            })}
          </div>
          <p className="mt-4 font-sans text-[10px] leading-snug text-wsj-muted">
            PER은 공시 재무 데이터 기반 AI 추정치이며 실제 시장 PER과 다를 수
            있습니다.
          </p>
        </aside>
      </div>
    </section>
  );
}
