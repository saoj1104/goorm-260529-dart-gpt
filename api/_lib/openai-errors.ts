export function formatOpenAiError(status: number, body: string): string {
  try {
    const parsed = JSON.parse(body) as {
      error?: { message?: string; code?: string; type?: string };
    };
    const code = parsed.error?.code;
    const message = parsed.error?.message ?? body;

    if (code === 'insufficient_quota' || message.includes('exceeded your current quota')) {
      return [
        'OpenAI API 사용 한도(quota)가 초과되었습니다.',
        'platform.openai.com → Settings → Billing에서 결제 수단·크레딧을 확인하거나,',
        '유효한 크레딧이 있는 API 키로 .env.local의 OPENAI_API_KEY를 교체해 주세요.',
      ].join(' ');
    }

    if (code === 'invalid_api_key' || status === 401) {
      return 'OpenAI API 키가 올바르지 않습니다. .env.local의 OPENAI_API_KEY를 확인해 주세요.';
    }

    if (code === 'rate_limit_exceeded' || status === 429) {
      return 'OpenAI API 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.';
    }

    return `OpenAI API 오류: ${message}`;
  } catch {
    return `OpenAI API 오류 (${status}): ${body.slice(0, 200)}`;
  }
}
