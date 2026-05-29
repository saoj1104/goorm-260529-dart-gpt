import type { CompareResponse, CorpSearchResult } from '../types/finance';

export async function searchCorps(query: string): Promise<CorpSearchResult[]> {
  const params = new URLSearchParams({ q: query });
  const res = await fetch(`/api/corp-search?${params}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? '기업 검색에 실패했습니다.');
  }
  const data = (await res.json()) as { results: CorpSearchResult[] };
  return data.results;
}

export async function compareCompanies(
  corpCodes: string[],
  bsnsYear: string,
): Promise<CompareResponse> {
  const res = await fetch('/api/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ corpCodes, bsnsYear }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? '재무 비교 분석에 실패했습니다.');
  }
  return res.json() as Promise<CompareResponse>;
}
