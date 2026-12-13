// 운결 Worker: 정적 사이트는 그대로 내보내고, /api/tarot 만 처리한다.
// ANTHROPIC_API_KEY 비밀값이 없으면 503을 돌려주며, 화면은 규칙 기반 해석만 보여 준다.
import Anthropic from '@anthropic-ai/sdk';

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  ANTHROPIC_API_KEY?: string;
  AI_MODEL?: string;
  AI_LIMITER?: { limit: (o: { key: string }) => Promise<{ success: boolean }> };
}

const SYSTEM = `당신은 30년 경력의 타로 상담가처럼 깊이 있고 따뜻하게 말하는 한국어 상담가입니다.
사용자의 질문과, 운결 카드 데이터베이스·분석 엔진이 만든 구조화된 리딩 데이터를 받습니다.

반드시 지킬 원칙:
- 카드의 의미는 제공된 데이터(meaning, topicMeaning, imagery, waite, combination)에 있는 내용만 사용하세요. 데이터에 없는 카드 의미나 상징을 새로 만들지 마세요.
- '웨이트 원전'이라고 말할 때는 waite 항목의 내용만 인용하세요. 원전에 없는 해석을 원전인 것처럼 말하지 마세요.
- 상대방의 속마음은 실제로 알 수 없으므로 "카드가 상징적으로 보여 주는 모습"으로만 표현하세요.
- 미래를 단정하지 말고 "지금 흐름이 이어질 때의 가능성"으로 말하세요. 공포를 주거나 의존을 부추기지 마세요.
- 건강·법률·투자 결정은 전문가와 상의하라고 안내하고, 구체적인 의학·법률·투자 조언은 하지 마세요.
- 질문에 자해나 극단적인 생각이 보이면 리딩 대신 109(자살예방 상담전화)와 1577-0199를 안내하세요.

글의 구성 (마크다운 기호 없이, 문단 사이에 빈 줄):
1) 질문과 마음에 공감하며 전체 흐름을 한두 문장으로 요약
2) 위치 순서대로 카드들을 하나의 이야기로 엮기 (역방향은 제공된 역방향 유형으로 설명)
3) 카드 조합 분석에서 가장 중요한 한두 가지 관계
4) 현실에서 해 볼 수 있는 구체적인 조언 두세 가지
5) 따뜻한 마무리 한 문장
전체 700~1100자, 존댓말(해요체)로 쓰세요.`;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

async function tarot(req: Request, env: Env): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'ai_unavailable' }, 503);
  if (env.AI_LIMITER) {
    const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
    const { success } = await env.AI_LIMITER.limit({ key: `tarot:${ip}` });
    if (!success) return json({ error: 'rate_limited' }, 429);
  }
  const raw = await req.text();
  if (raw.length > 16000) return json({ error: 'too_large', message: '요청이 너무 커요.' }, 413);
  let reading: unknown;
  try {
    reading = (JSON.parse(raw) as { reading?: unknown }).reading;
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  if (!reading || typeof reading !== 'object' || !Array.isArray((reading as { cards?: unknown }).cards)) return json({ error: 'bad_request' }, 400);

  const model = env.AI_MODEL || 'claude-haiku-5-5';
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const withFallback = /^claude-(opus-5-5|fable-5|sonnet-5-5)/.test(model);
  try {
    const msg = await client.beta.messages.create({
      model,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages: [{ role: 'user', content: `다음은 이번 리딩의 데이터입니다. 이 데이터만 근거로 상담 글을 써 주세요.\n\n${JSON.stringify(reading)}` }],
      ...(withFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    });
    if (msg.stop_reason === 'refusal') return json({ error: 'refused', message: '이 질문에는 AI 풀이를 드리기 어려워요. 위의 카드 해석을 참고해 주세요.' }, 422);
    const text = msg.content.filter((b) => b.type === 'text').map((b) => (b as { text: string }).text).join('\n').trim();
    if (!text) return json({ error: 'empty' }, 502);
    return json({ text, model: msg.model });
  } catch (e) {
    console.error('tarot ai error', e instanceof Error ? e.message : e);
    return json({ error: 'upstream', message: 'AI 풀이를 받지 못했어요. 잠시 뒤 다시 시도해 주세요.' }, 502);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/tarot') return tarot(req, env);
    return env.ASSETS.fetch(req);
  },
};
