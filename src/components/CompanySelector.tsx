import { useCallback, useEffect, useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import type { CorpSearchResult } from '../types/finance';

function SelectedChip({
  name,
  code,
  onRemove,
}: {
  name: string;
  code: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-2 border border-wsj-ink bg-white px-3 py-1 font-sans text-sm">
      <span className="font-serif font-semibold">{name}</span>
      <span className="text-wsj-muted">({code})</span>
      <button
        type="button"
        onClick={onRemove}
        className="text-wsj-muted hover:text-wsj-ink"
        aria-label={`${name} 제거`}
      >
        ×
      </button>
    </span>
  );
}

export function CompanySelector() {
  const {
    selected,
    searchResults,
    searching,
    bsnsYear,
    loading,
    error,
    addCompany,
    removeCompany,
    searchCompanies,
    runCompare,
    setBsnsYear,
  } = useFinanceStore();

  const [query, setQuery] = useState('');

  const debouncedSearch = useCallback(
    (value: string) => {
      const id = setTimeout(() => searchCompanies(value), 300);
      return () => clearTimeout(id);
    },
    [searchCompanies],
  );

  useEffect(() => {
    return debouncedSearch(query);
  }, [query, debouncedSearch]);

  const pick = (item: CorpSearchResult) => {
    addCompany({
      corpCode: item.corpCode,
      corpName: item.corpName,
      stockCode: item.stockCode,
    });
    setQuery('');
  };

  const canCompare = selected.length >= 2 && !loading;
  const selectionHint =
    selected.length === 0
      ? '검색 후 비교할 기업을 선택하세요. (최소 2개)'
      : selected.length === 1
        ? '비교하려면 기업을 1개 더 선택하세요.'
        : `${selected.length}개 선택됨 · 분석 가능`;

  return (
    <section className="border border-wsj-ink bg-white p-5">
      <h2 className="font-serif text-xl font-bold text-wsj-ink">기업 검색 및 선택</h2>
      <p className="mt-1 font-sans text-sm text-wsj-muted">
        상장 기업(6자리 종목코드)을 검색해 비교 대상을 최대 3개까지 선택하세요.
      </p>

      <div className="mt-4 flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 font-sans text-sm">
          <span className="font-semibold text-wsj-ink">기업명 검색</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 삼성전자, SK하이닉스"
            className="min-w-[240px] border border-wsj-ink bg-wsj-paper px-3 py-2 font-sans text-sm outline-none focus:ring-1 focus:ring-wsj-ink"
          />
        </label>
        <label className="flex flex-col gap-1 font-sans text-sm">
          <span className="font-semibold text-wsj-ink">사업연도</span>
          <input
            type="text"
            value={bsnsYear}
            onChange={(e) => setBsnsYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="w-24 border border-wsj-ink bg-wsj-paper px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-wsj-ink"
          />
        </label>
        <div className="flex flex-col items-start justify-end gap-1">
          <button
            type="button"
            disabled={!canCompare}
            onClick={() => runCompare()}
            title={!canCompare ? '기업 2개 이상 선택 필요' : undefined}
            className="border-2 border-wsj-ink bg-wsj-ink px-6 py-2 font-sans text-sm font-semibold uppercase tracking-wide text-wsj-paper transition enabled:hover:bg-wsj-paper enabled:hover:text-wsj-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? '분석 중…' : '재무 비교 · AI 분석'}
          </button>
          <p className="font-sans text-xs text-wsj-muted">{selectionHint}</p>
        </div>
      </div>

      {searching && (
        <p className="mt-2 font-sans text-xs text-wsj-muted">검색 중…</p>
      )}

      {!searching && query.trim().length > 0 && searchResults.length === 0 && !error && (
        <p className="mt-2 font-sans text-xs text-wsj-muted">
          검색 결과가 없습니다. 다른 키워드로 시도해 보세요.
        </p>
      )}

      {searchResults.length > 0 && query.trim().length > 0 && (
        <ul className="mt-2 max-h-48 overflow-y-auto border border-wsj-rule bg-wsj-paper">
          {searchResults.map((item) => (
            <li key={item.corpCode}>
              <button
                type="button"
                onClick={() => pick(item)}
                disabled={selected.length >= 3}
                className="flex w-full items-center justify-between px-3 py-2 text-left font-sans text-sm hover:bg-white disabled:opacity-50"
              >
                <span className="font-serif font-semibold">{item.corpName}</span>
                <span className="text-wsj-muted">{item.stockCode}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {selected.map((c) => (
            <SelectedChip
              key={c.corpCode}
              name={c.corpName}
              code={c.stockCode}
              onRemove={() => removeCompany(c.corpCode)}
            />
          ))}
        </div>
      )}

      {error && (
        <p className="mt-3 border-l-4 border-red-800 bg-red-50 px-3 py-2 font-sans text-sm text-red-900">
          {error}
        </p>
      )}
    </section>
  );
}
