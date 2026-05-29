import type { CompanyFinance, GPTAnalysis } from '../../src/types/finance';
import { formatOpenAiError } from './openai-errors';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    growthComparison: { type: 'string' },
    stabilityComparison: { type: 'string' },
    investmentOpinion: { type: 'string' },
    metrics: {
      type: 'object',
      properties: {
        roe: {
          type: 'object',
          additionalProperties: { type: 'number' },
        },
        per: {
          type: 'object',
          additionalProperties: { type: 'number' },
        },
      },
      required: ['roe', 'per'],
      additionalProperties: false,
    },
  },
  required: [
    'growthComparison',
    'stabilityComparison',
    'investmentOpinion',
    'metrics',
  ],
  additionalProperties: false,
} as const;

export async function analyzeWithGpt(
  apiKey: string,
  companies: CompanyFinance[],
  bsnsYear: string,
): Promise<GPTAnalysis> {
  const payload = companies.map((c) => ({
    corpName: c.corpName,
    stockCode: c.stockCode,
    revenue: c.revenue,
    operatingProfit: c.operatingProfit,
    netIncome: c.netIncome,
    totalAssets: c.totalAssets,
    totalLiabilities: c.totalLiabilities,
    totalEquity: c.totalEquity,
    debtRatio:
      c.totalEquity > 0 ? (c.totalLiabilities / c.totalEquity) * 100 : null,
    roe: c.totalEquity > 0 ? (c.netIncome / c.totalEquity) * 100 : null,
  }));

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'financial_comparison',
          strict: true,
          schema: ANALYSIS_SCHEMA,
        },
      },
      messages: [
        {
          role: 'system',
          content:
            '당신은 월스트리트저널 스타일의 한국어 증권 애널리스트입니다. 공시 재무 데이터만 근거로 기업 비교 평론을 작성합니다. metrics.roe와 metrics.per 객체의 키는 반드시 각 기업의 corpName(정확한 한글 회사명)과 일치해야 합니다. PER은 시장가가 없으므로 업종·성장성·이익률을 반영한 합리적 추정치(배수)로 제시합니다.',
        },
        {
          role: 'user',
          content: `${bsnsYear} 사업연도 연간 재무제표(원 단위) 비교 데이터:\n${JSON.stringify(payload, null, 2)}\n\n성장성·안정성 비교와 종합 투자 의견을 전문적으로 작성하세요.`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(formatOpenAiError(res.status, err));
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('GPT 응답이 비어 있습니다.');

  return JSON.parse(content) as GPTAnalysis;
}
