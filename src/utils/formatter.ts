const EOK = 100_000_000;

export function formatEokWon(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const eok = value / EOK;
  const abs = Math.abs(eok);
  const formatted =
    abs >= 100
      ? eok.toLocaleString('ko-KR', { maximumFractionDigits: 0 })
      : eok.toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  return `${formatted}억`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${value.toLocaleString('ko-KR', { maximumFractionDigits: 1 })}%`;
}

export function parseDartAmount(raw: string | undefined): number {
  if (!raw || raw === '-') return 0;
  const cleaned = raw.replace(/,/g, '').trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function calcDebtRatio(liabilities: number, equity: number): number {
  if (equity === 0) return 0;
  return (liabilities / equity) * 100;
}

export function calcRoe(netIncome: number, equity: number): number {
  if (equity === 0) return 0;
  return (netIncome / equity) * 100;
}

export const serifDisplayClass = 'font-serif';
