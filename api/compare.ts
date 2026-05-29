import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchCompanyFinance } from './_lib/dart';
import { analyzeWithGpt } from './_lib/openai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const dartKey = process.env.DART_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!dartKey || !openaiKey) {
    return res.status(500).json({
      error: '서버 환경변수(DART_API_KEY, OPENAI_API_KEY)가 설정되지 않았습니다.',
    });
  }

  const body = req.body as { corpCodes?: string[]; bsnsYear?: string };
  const corpCodes = body.corpCodes?.filter(Boolean) ?? [];
  const bsnsYear = (body.bsnsYear ?? String(new Date().getFullYear() - 1)).trim();

  if (corpCodes.length < 2 || corpCodes.length > 3) {
    return res.status(400).json({
      error: '비교할 기업은 2~3개를 선택해야 합니다.',
    });
  }

  if (!/^\d{4}$/.test(bsnsYear)) {
    return res.status(400).json({ error: '사업연도는 4자리 숫자여야 합니다.' });
  }

  try {
    const companies = await Promise.all(
      corpCodes.map((code) =>
        fetchCompanyFinance(dartKey, code.padStart(8, '0'), bsnsYear),
      ),
    );

    try {
      const analysis = await analyzeWithGpt(openaiKey, companies, bsnsYear);
      return res.status(200).json({ companies, analysis, bsnsYear });
    } catch (gptError) {
      const message =
        gptError instanceof Error ? gptError.message : 'GPT 분석 실패';
      return res.status(200).json({
        companies,
        analysis: null,
        bsnsYear,
        gptWarning: message,
      });
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : '비교 분석 실패';
    return res.status(500).json({ error: message });
  }
}
