// 실제 타로 상담처럼, 카드를 한 장씩 뒤집으며 상담가가 말해 주는 대본을 만든다.
// 카드 의미는 모두 데이터베이스(src/content/tarot)와 리딩 엔진(tarotReading.ts)의 결과에서 가져온다.
import { josa, TOPIC_LABEL, type CardReading, type Finding, type PositionKind, type Reading, type TopicKey } from './tarotReading';

export interface CardTalk {
  opening: string; // 어떤 자리인지
  reveal: string; // 어떤 카드가 나왔고 그림이 무엇을 보여 주는지
  meaning: string; // 이 자리에서의 뜻
  forQuestion?: string; // 질문 주제와 연결한 풀이
  link?: string; // 앞서 나온 카드와 함께 본 이야기
}

export interface ReaderAnswer {
  headline: string; // 질문에 대한 한 줄 답
  because: string[]; // 그렇게 본 이유
  story: string[]; // 카드 전체를 이은 이야기
  todo: string[]; // 지금 해 볼 것
  caution?: string;
  closing: string;
}

export interface ReaderScript {
  intro: string;
  cards: CardTalk[];
  answer: ReaderAnswer;
}

const ORD = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째', '일곱 번째', '여덟 번째', '아홉 번째', '열 번째'];

/** 질문 주제별로 '될까요?'에 답할 때 쓰는 말 */
const CHANCE: Record<TopicKey, string> = {
  general: '바라는 일이 이뤄질 가능성',
  love: '이 마음이 이어질 가능성',
  partner: '두 사람의 마음이 통할 가능성',
  reunion: '다시 이어질 가능성',
  marriage: '결혼으로 이어질 가능성',
  work: '일이 원하는 대로 풀릴 가능성',
  jobChange: '이직이 좋은 결과로 이어질 가능성',
  business: '사업이 자리 잡을 가능성',
  money: '금전 흐름이 나아질 가능성',
  relations: '관계가 풀릴 가능성',
  study: '원하는 결과를 얻을 가능성',
  decision: '이 선택이 좋은 결과로 이어질 가능성',
};

const HOW_Q = /무엇|뭘|뭐가|뭐를|어떻게|어떤|왜|언제|어디|무슨|방법/;

function firstSentence(s: string): string {
  const m = s.match(/^.+?[.!?](\s|$)/);
  return (m ? m[0] : s).trim();
}

/** 카드 한 장의 분위기 점수 (-2~2). 어려운 카드의 역방향이 '벗어나는 과정'이면 오히려 나아지는 쪽으로 본다. */
export function cardScore(r: CardReading): number {
  const t = r.card.tone;
  if (!r.reversed) return t;
  if (t < 0 && r.revType === 'release') return t * 0.5 + 1;
  return t * 0.5 - 0.3;
}

const WEIGHT: Partial<Record<PositionKind, number>> = { outcome: 2, future: 2, advice: 0.5, obstacle: 0.7 };

export function overallScore(cards: CardReading[]): number {
  let s = 0, w = 0;
  for (const c of cards) {
    const k = WEIGHT[c.position.kind] ?? 1;
    s += cardScore(c) * k;
    w += k;
  }
  return w ? s / w : 0;
}

/** 이야기 속에서 카드를 부르는 말: 역방향이면 상태를 앞에 붙인다. */
function themeOf(c: CardReading): string {
  return c.reversed ? `'${c.revTypeLabel}' 상태의 ${c.card.theme}` : c.card.theme;
}

function storySentence(c: CardReading): string {
  const x = themeOf(c);
  switch (c.position.kind) {
    case 'past': return `지나온 흐름에는 ${x}의 기운이 깔려 있어요.`;
    case 'present': return `지금 상황의 중심에는 ${josa(x, '이/가')} 있어요.`;
    case 'future': return c.reversed ? `앞으로는 ${c.card.theme}의 방향이지만 시간이 더 걸리거나 다른 모습으로 올 수 있어요.` : `앞으로는 ${x} 쪽으로 흘러갈 가능성이 보여요.`;
    case 'cause': return `문제의 뿌리에는 ${josa(x, '이/가')} 있어요.`;
    case 'obstacle': return c.reversed ? `앞을 막는 것은 ${josa(x, '이에요/예요')}.` : c.card.at.obstacle;
    case 'inner': return `당신의 마음속에는 ${josa(x, '이/가')} 자리 잡고 있어요.`;
    case 'other': return `상대의 입장은 상징적으로 보면 ${x}에 가까워요.`;
    case 'external': return `주변은 ${x}의 분위기예요.`;
    case 'goal': return `마음이 바라는 것은 ${josa(x, '이에요/예요')}.`;
    case 'hope': return `기대와 걱정은 ${x}에 함께 걸려 있어요.`;
    case 'choice': return `${c.position.label} ${x}의 흐름을 만나요.`;
    case 'advice': return c.reversed ? `조언 카드는 ${c.card.theme}의 힘을 안에서 다시 채우라고 말해요.` : `조언 자리에는 ${josa(c.card.ko, '이/가')} 나왔어요. 그 메시지는 아래 '지금 해 볼 것'에 담았어요.`;
    case 'outcome': return c.reversed ? `결과는 ${c.card.theme}의 방향이지만 늦게 오거나 다른 형태로 나타날 수 있어요.` : `조언을 따른다면 ${x}의 방향으로 이어질 가능성이 커요.`;
  }
}

function cardName(c: CardReading): string {
  return `${c.card.ko}${c.reversed ? '(역방향)' : ''}`;
}

export function buildScript(r: Reading): ReaderScript {
  const n = r.cards.length;
  const q = r.question.text;
  const intro = q
    ? `"${q}" 이 질문을 마음에 담고 고르신 ${n}장이에요. ${n > 1 ? '한 장씩 뒤집으면서 카드가 하는 이야기를 들려드릴게요.' : '카드를 뒤집어 볼게요.'}`
    : `지금의 흐름을 떠올리며 고르신 ${n}장이에요. ${n > 1 ? '한 장씩 뒤집으면서 이야기해 볼게요.' : '카드를 뒤집어 볼게요.'}`;

  // 카드별로 앞 카드와 이어지는 조합 하나씩만 쓴다.
  const used = new Set<Finding>();
  // 원소 관계는 자리끼리의 이야기라 카드 대사에는 넣지 않고, 같은 말이 반복되지 않도록 두 번까지만 잇는다.
  const pairFindings = r.findings.filter((f) => f.cards.length === 2 && f.kind !== 'flow' && f.kind !== 'element');
  let links = 0;

  const cards: CardTalk[] = r.cards.map((c, i) => {
    const opening = n === 1
      ? `이 카드는 ${josa(c.position.hint, '을/를')} 보여 줘요.`
      : `${ORD[i] ?? `${i + 1}번째`} 카드는 '${c.position.label}' 자리예요. ${josa(c.position.hint, '을/를')} 보여 주는 자리죠.`;
    const reveal = c.reversed
      ? `${josa(c.card.ko, '이/가')} 거꾸로 나왔네요. ${firstSentence(c.card.scene)} 역방향은 나쁜 뜻이 아니라 이 기운이 지금 '${c.revTypeLabel}' 상태라는 신호예요.`
      : `${josa(c.card.ko, '이/가')} 나왔네요. ${firstSentence(c.card.scene)}`;
    let forQuestion: string | undefined;
    if (c.topicText) forQuestion = `질문하신 ${josa(TOPIC_LABEL[r.topic], '과/와')} 이어서 보면, ${c.topicText}`;
    let link: string | undefined;
    if (i > 0 && links < 2) {
      const before = new Set(r.cards.slice(0, i).map((x) => x.card.id));
      const f = pairFindings.find((x) => !used.has(x) && x.cards.includes(c.card.id) && x.cards.some((id) => id !== c.card.id && before.has(id)));
      if (f) {
        used.add(f);
        links++;
        const otherId = f.cards.find((id) => id !== c.card.id)!;
        const other = r.cards.find((x) => x.card.id === otherId)!;
        link = `앞에 나온 ${josa(other.card.ko, '과/와')} 함께 보면, ${f.text}`;
      }
    }
    return { opening, reveal, meaning: c.positionText, forQuestion, link };
  });

  // ---------- 해답 ----------
  const center = r.cards.find((c) => c.position.kind === 'present') ?? r.cards[0];
  const end = r.cards.find((c) => c.position.kind === 'outcome') ?? r.cards.find((c) => c.position.kind === 'future');
  const adv = r.cards.find((c) => c.position.kind === 'advice');
  const obs = r.cards.find((c) => c.position.kind === 'obstacle');
  const key = adv ?? end ?? center;
  const s = overallScore(r.cards);
  const because: string[] = [];
  let headline: string;

  if (r.spread.id === 'choice' && n === 4) {
    const [, a, b] = r.cards;
    const sa = cardScore(a), sb = cardScore(b);
    if (Math.abs(sa - sb) < 0.8) {
      headline = '두 길의 차이는 크지 않아요. 무엇을 더 소중히 여기는지가 답이에요.';
      because.push(`A에는 ${cardName(a)}, B에는 ${cardName(b)} 카드가 나왔어요. 어느 쪽도 크게 기울지 않았어요.`);
    } else {
      const win = sa > sb ? 'A' : 'B';
      const [w, l] = sa > sb ? [a, b] : [b, a];
      headline = `카드는 ${win} 쪽의 흐름이 더 순조롭다고 말해요.`;
      because.push(`${win} 자리의 ${josa(cardName(w), '은/는')} ${w.card.theme}의 흐름을, 다른 쪽의 ${josa(cardName(l), '은/는')} ${l.card.theme}의 흐름을 보여 줘요.`);
    }
  } else if (q && HOW_Q.test(q)) {
    headline = key.reversed
      ? `카드가 주는 답은 '${key.card.theme}'의 힘을 밖이 아니라 안에서 다시 세우는 거예요.`
      : `카드가 주는 답을 한마디로 하면 '${key.card.theme}'${josa(key.card.theme, '이에요/예요').slice(key.card.theme.length)}.`;
    because.push(`${key.position.label} 자리에 나온 ${josa(cardName(key), '이/가')} 그 열쇠를 쥐고 있어요. ${key.reversed ? key.positionText : key.card.at.advice}`);
  } else if (r.question.yesNo) {
    const chance = CHANCE[r.topic];
    headline = s >= 0.8 ? `결론부터 말씀드리면, ${josa(chance, '은/는')} 충분히 열려 있어요.`
      : s >= 0.2 ? `결론부터 말씀드리면, ${josa(chance, '은/는')} 있어요. 다만 저절로 오기보다 지금의 태도에 달려 있어요.`
      : s > -0.5 ? `솔직히 말씀드리면, 지금은 반반이에요. 앞으로의 선택에 따라 어느 쪽으로든 갈 수 있어요.`
      : `솔직히 말씀드리면, 지금 흐름 그대로라면 쉽지 않아요. 하지만 길이 닫힌 건 아니에요.`;
  } else {
    const t = (end ?? center).card.theme;
    headline = `이 질문에 카드가 비추는 핵심은 '${t}'${josa(t, '이에요/예요').slice(t.length)}.`;
  }

  if (!(r.spread.id === 'choice' && n === 4)) {
    if (end && end !== key) because.push(`${end.position.label} 자리의 ${josa(cardName(end), '은/는')} ${end.reversed ? `${end.card.theme}의 방향이 늦어지거나 다른 모습으로 올 수 있음을` : `${end.card.theme}의 방향을`} 보여 줘요.`);
    else if (!end && center !== key) because.push(`중심 카드 ${josa(cardName(center), '은/는')} ${themeOf(center)}의 흐름을 보여 줘요.`);
    if (obs) because.push(`걸림돌 자리에는 ${josa(cardName(obs), '이/가')} 나왔어요. ${obs.reversed ? firstSentence(obs.positionText) : obs.card.at.obstacle} 이것이 풀리면 흐름이 훨씬 가벼워져요.`);
    if (r.question.yesNo && r.spread.id !== 'choice') {
      const side = (c: CardReading) => c !== end && c !== key && !['obstacle', 'advice'].includes(c.position.kind);
      const helps = r.cards.filter((c) => side(c) && cardScore(c) >= 1).slice(0, 2);
      const hurts = r.cards.filter((c) => side(c) && cardScore(c) <= -1).slice(0, 1);
      if (helps.length) because.push(`${helps.map((c) => `${c.position.label}의 ${c.card.ko}`).join(', ')} 카드가 원하는 방향을 밀어 주고 있어요.`);
      if (hurts.length) because.push(`${hurts[0].position.label}의 ${hurts[0].card.ko} 카드는 ${hurts[0].card.negative.replace(/\.$/, '')} 쪽을 조심하라고 말해요.`);
    }
  }

  // 이야기: 카드 순서대로, 서너 문장씩 묶는다.
  const sentences = r.cards.map(storySentence);
  const flow = r.findings.find((f) => f.kind === 'flow');
  const highlight = r.findings.find((f) => !used.has(f) && (f.kind === 'strengthen' || f.kind === 'tension' || f.kind === 'transform'));
  const story: string[] = [];
  for (let i = 0; i < sentences.length; i += 3) story.push(sentences.slice(i, i + 3).join(' '));
  if (highlight) story.push(`특히 ${highlight.title.split(':')[0].trim()} 카드의 만남이 눈에 띄어요. ${highlight.text}`);
  if (flow && n > 2) story.push(flow.text);

  const todo: string[] = [];
  for (const a of r.advice) if (!todo.some((t) => t.includes(a) || a.includes(t))) todo.push(a);
  todo.splice(3);
  const caution = r.cards.filter((c) => cardScore(c) < 0).map((c) => c.card.caution)[0];
  const word = key.card.keywords.up[0];
  const ending = josa(word, '이에요/예요').slice(word.length);
  const closing = `마지막으로 ${key.card.ko} 카드가 건네는 한마디는 '${word}'${ending}. 카드는 정해진 운명이 아니라 지금의 흐름을 비추는 거울이에요. 어느 쪽으로 걸어갈지는 언제나 당신이 정할 수 있어요.`;

  return { intro, cards, answer: { headline, because, story, todo, caution, closing } };
}
