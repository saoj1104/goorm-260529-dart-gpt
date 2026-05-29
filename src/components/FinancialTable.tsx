import type { CompanyFinance } from '../types/finance';
import {
  calcDebtRatio,
  calcRoe,
  formatEokWon,
  formatPercent,
} from '../utils/formatter';

interface Row {
  label: string;
  getValue: (c: CompanyFinance) => string;
}

function buildRows(): Row[] {
  return [
    { label: '매출액', getValue: (c) => formatEokWon(c.revenue) },
    { label: '영업이익', getValue: (c) => formatEokWon(c.operatingProfit) },
    { label: '당기순이익', getValue: (c) => formatEokWon(c.netIncome) },
    { label: '자산총계', getValue: (c) => formatEokWon(c.totalAssets) },
    { label: '부채총계', getValue: (c) => formatEokWon(c.totalLiabilities) },
    { label: '자본총계', getValue: (c) => formatEokWon(c.totalEquity) },
    {
      label: '부채비율',
      getValue: (c) =>
        formatPercent(calcDebtRatio(c.totalLiabilities, c.totalEquity)),
    },
    {
      label: 'ROE',
      getValue: (c) => formatPercent(calcRoe(c.netIncome, c.totalEquity)),
    },
  ];
}

interface FinancialTableProps {
  companies: CompanyFinance[];
}

export function FinancialTable({ companies }: FinancialTableProps) {
  if (companies.length === 0) {
    return (
      <section className="border border-dashed border-wsj-rule bg-white/60 p-8 text-center">
        <p className="font-serif text-lg italic text-wsj-muted">
          기업을 선택하고 비교 분석을 실행하면 재무 지표가 표시됩니다.
        </p>
      </section>
    );
  }

  const rows = buildRows();

  return (
    <section className="overflow-x-auto border-2 border-wsj-ink bg-white">
      <div className="border-b border-wsj-ink bg-wsj-paper px-4 py-3">
        <h2 className="font-serif text-xl font-bold text-wsj-ink">재무 비교 그리드</h2>
        <p className="font-sans text-xs text-wsj-muted">단위: 억 원 (표시 항목 제외)</p>
      </div>
      <table className="w-full min-w-[640px] border-collapse font-sans text-sm">
        <thead>
          <tr className="border-b-2 border-wsj-ink bg-wsj-paper">
            <th className="px-4 py-3 text-left font-serif font-bold text-wsj-ink">
              지표
            </th>
            {companies.map((c) => (
              <th
                key={c.corpCode}
                className="border-l border-wsj-rule px-4 py-3 text-right font-serif font-bold text-wsj-ink"
              >
                <div>{c.corpName}</div>
                <div className="text-xs font-normal text-wsj-muted">{c.stockCode}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.label}
              className={i % 2 === 0 ? 'bg-white' : 'bg-wsj-paper/50'}
            >
              <td className="border-t border-wsj-rule px-4 py-3 font-semibold text-wsj-ink">
                {row.label}
              </td>
              {companies.map((c) => (
                <td
                  key={c.corpCode}
                  className="border-l border-t border-wsj-rule px-4 py-3 text-right tabular-nums"
                >
                  {row.getValue(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
