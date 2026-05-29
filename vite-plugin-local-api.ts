import { config } from 'dotenv';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { resolve } from 'node:path';

config({ path: resolve(process.cwd(), '.env.local') });

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolveBody(data));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function localApiPlugin(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        if (!url.startsWith('/api/')) {
          next();
          return;
        }

        const dartKey = process.env.DART_API_KEY;
        const openaiKey = process.env.OPENAI_API_KEY;

        if (!dartKey || !openaiKey) {
          sendJson(res, 500, {
            error: 'DART_API_KEY 또는 OPENAI_API_KEY가 .env.local에 없습니다.',
          });
          return;
        }

        try {
          if (url.startsWith('/api/corp-search')) {
            if (req.method !== 'GET') {
              sendJson(res, 405, { error: 'Method not allowed' });
              return;
            }
            const parsed = new URL(url, 'http://localhost');
            const q = parsed.searchParams.get('q')?.trim() ?? '';
            if (!q) {
              sendJson(res, 400, { error: '검색어를 입력하세요.' });
              return;
            }
            const { searchKospiCorps } = await import('./api/_lib/dart');
            const results = await searchKospiCorps(dartKey, q);
            sendJson(res, 200, { results });
            return;
          }

          if (url.startsWith('/api/compare')) {
            if (req.method !== 'POST') {
              sendJson(res, 405, { error: 'Method not allowed' });
              return;
            }
            const body = JSON.parse(await readBody(req)) as {
              corpCodes?: string[];
              bsnsYear?: string;
            };
            const corpCodes = body.corpCodes?.filter(Boolean) ?? [];
            const bsnsYear = (
              body.bsnsYear ?? String(new Date().getFullYear() - 1)
            ).trim();

            if (corpCodes.length < 2 || corpCodes.length > 3) {
              sendJson(res, 400, {
                error: '비교할 기업은 2~3개를 선택해야 합니다.',
              });
              return;
            }
            if (!/^\d{4}$/.test(bsnsYear)) {
              sendJson(res, 400, { error: '사업연도는 4자리 숫자여야 합니다.' });
              return;
            }

            const { fetchCompanyFinance } = await import('./api/_lib/dart');
            const { analyzeWithGpt } = await import('./api/_lib/openai');

            const companies = await Promise.all(
              corpCodes.map((code) =>
                fetchCompanyFinance(dartKey, code.padStart(8, '0'), bsnsYear),
              ),
            );
            try {
              const analysis = await analyzeWithGpt(openaiKey, companies, bsnsYear);
              sendJson(res, 200, { companies, analysis, bsnsYear });
            } catch (gptError) {
              const message =
                gptError instanceof Error ? gptError.message : 'GPT 분석 실패';
              sendJson(res, 200, {
                companies,
                analysis: null,
                bsnsYear,
                gptWarning: message,
              });
            }
            return;
          }

          sendJson(res, 404, { error: 'Not found' });
        } catch (e) {
          const message = e instanceof Error ? e.message : '서버 오류';
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}
