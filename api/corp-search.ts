import type { VercelRequest, VercelResponse } from '@vercel/node';
import { searchKospiCorps } from './_lib/dart';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const dartKey = process.env.DART_API_KEY;
  if (!dartKey) {
    return res.status(500).json({ error: 'DART_API_KEY가 설정되지 않았습니다.' });
  }

  const q = String(req.query.q ?? '').trim();
  if (q.length < 1) {
    return res.status(400).json({ error: '검색어를 입력하세요.' });
  }

  try {
    const results = await searchKospiCorps(dartKey, q);
    return res.status(200).json({ results });
  } catch (e) {
    const message = e instanceof Error ? e.message : '검색 실패';
    return res.status(500).json({ error: message });
  }
}
