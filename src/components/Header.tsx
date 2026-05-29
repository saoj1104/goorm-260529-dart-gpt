export function Header() {
  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <header className="border-b-2 border-wsj-ink pb-4">
      <p className="font-sans text-xs uppercase tracking-[0.2em] text-wsj-muted">
        KOSPI Financial Intelligence
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold tracking-tight text-wsj-ink md:text-5xl">
        WallStreet-Insight
      </h1>
      <p className="mt-2 font-serif text-sm italic text-wsj-muted">
        Open DART × GPT 기반 상장 기업 재무 비교 대시보드
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-wsj-rule pt-3 font-sans text-xs text-wsj-muted">
        <span>{today}</span>
        <span className="text-wsj-rule">|</span>
        <span>데이터 출처: 금융감독원 전자공시(DART)</span>
      </div>
    </header>
  );
}
