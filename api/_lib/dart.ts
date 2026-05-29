import AdmZip from 'adm-zip';
import { XMLParser } from 'fast-xml-parser';
import type { CompanyFinance, CorpSearchResult } from '../../src/types/finance';
import { parseDartAmount } from '../../src/utils/formatter';

const DART_BASE = 'https://opendart.fss.or.kr/api';

const ACCOUNT_ALIASES: Record<string, keyof Omit<CompanyFinance, 'corpCode' | 'corpName' | 'stockCode'>> = {
  매출액: 'revenue',
  영업이익: 'operatingProfit',
  '당기순이익': 'netIncome',
  '당기순이익(손실)': 'netIncome',
  '분기순이익': 'netIncome',
  '분기순이익(손실)': 'netIncome',
  자산총계: 'totalAssets',
  부채총계: 'totalLiabilities',
  자본총계: 'totalEquity',
};

interface CorpListItem {
  corp_code: string;
  corp_name: string;
  stock_code: string;
}

let corpCache: CorpListItem[] | null = null;

function normalizeStockCode(code: unknown): string {
  const digits = String(code ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.padStart(6, '0').slice(-6);
}

async function loadKospiCorps(apiKey: string): Promise<CorpListItem[]> {
  if (corpCache) return corpCache;

  const url = `${DART_BASE}/corpCode.xml?crtfc_key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('DART 고유번호 목록을 불러오지 못했습니다.');

  const buffer = Buffer.from(await res.arrayBuffer());
  const zip = new AdmZip(buffer);
  const entry = zip.getEntries().find((e) => e.entryName.endsWith('.xml'));
  if (!entry) throw new Error('DART XML 파일을 찾을 수 없습니다.');

  const xml = entry.getData().toString('utf8');
  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(xml) as {
    result?: { list?: CorpListItem | CorpListItem[] };
  };

  const raw = parsed.result?.list;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];

  // corpCode.xml: stock_code가 숫자(5930)로 오는 경우가 많아 6자리로 정규화
  const listed = list.filter((c) => normalizeStockCode(c.stock_code).length === 6);
  if (listed.length === 0) {
    throw new Error('상장 기업 목록을 파싱하지 못했습니다.');
  }
  corpCache = listed;

  return corpCache;
}

export async function searchKospiCorps(
  apiKey: string,
  query: string,
  limit = 15,
): Promise<CorpSearchResult[]> {
  const corps = await loadKospiCorps(apiKey);
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return corps
    .filter((c) => {
      const name = String(c.corp_name ?? '').toLowerCase();
      const code = String(c.stock_code ?? '').trim();
      return name.includes(q) || code.includes(q);
    })
    .slice(0, limit)
    .map((c) => ({
      corpCode: String(c.corp_code).padStart(8, '0'),
      corpName: String(c.corp_name),
      stockCode: normalizeStockCode(c.stock_code),
    }));
}

interface DartAccountRow {
  account_nm?: string;
  thstrm_amount?: string;
  corp_name?: string;
  stock_code?: string;
}

export async function fetchCompanyFinance(
  apiKey: string,
  corpCode: string,
  bsnsYear: string,
): Promise<CompanyFinance> {
  const params = new URLSearchParams({
    crtfc_key: apiKey,
    corp_code: corpCode,
    bsns_year: bsnsYear,
    reprt_code: '11011',
  });

  const url = `${DART_BASE}/fnlttSinglAcnt.json?${params}`;
  const res = await fetch(url);
  const data = (await res.json()) as {
    status: string;
    message: string;
    list?: DartAccountRow[];
  };

  if (data.status !== '000' || !data.list?.length) {
    throw new Error(
      data.message || `재무제표 데이터가 없습니다. (${corpCode}, ${bsnsYear})`,
    );
  }

  const finance: CompanyFinance = {
    corpCode,
    corpName: data.list[0].corp_name ?? corpCode,
    stockCode: (data.list[0].stock_code ?? '').trim(),
    revenue: 0,
    operatingProfit: 0,
    netIncome: 0,
    totalAssets: 0,
    totalLiabilities: 0,
    totalEquity: 0,
  };

  for (const row of data.list) {
    const key = row.account_nm ? ACCOUNT_ALIASES[row.account_nm] : undefined;
    if (!key) continue;
    const amount = parseDartAmount(row.thstrm_amount);
    if (amount !== 0 || finance[key] === 0) {
      finance[key] = amount;
    }
  }

  return finance;
}
