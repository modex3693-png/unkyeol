// 타로 리딩 분석 엔진.
// 카드 데이터베이스(검증된 기본 해석)만을 재료로, 질문·위치·역방향 유형·카드 조합을 분석해 구조화된 리딩을 만든다.
// AI 상담 문장은 이 결과를 받아 다듬기만 하고, 새로운 카드 의미를 지어내지 않도록 분리되어 있다.
import {
  CARD_BY_ID, MAJOR_INFO, NUMBER_INFO, OPPOSED_TAGS, REV_TYPE_INFO, SUIT_INFO, TAG_KO,
  type CardData, type RevType, type Tag, type TopicReadings,
} from '../content/tarot';
import { PAIRS } from '../content/tarot/pairs';

export type TopicKey = 'general' | keyof TopicReadings;
export type PositionKind = 'past' | 'present' | 'future' | 'cause' | 'obstacle' | 'inner' | 'external' | 'other' | 'advice' | 'outcome' | 'goal' | 'hope' | 'choice';
export type SpreadId = 'one' | 'three' | 'sao' | 'choice' | 'relation' | 'celtic';

export interface SpreadPosition { label: string; kind: PositionKind; hint: string }
export interface Spread { id: SpreadId; name: string; desc: string; positions: SpreadPosition[] }

export const TOPIC_LABEL: Record<TopicKey, string> = {
  general: '전체 흐름', love: '연애', partner: '상대의 마음', reunion: '재회', marriage: '결혼', work: '직장',
  jobChange: '이직', business: '사업', money: '재물', relations: '인간관계', study: '학업', decision: '선택',
};

export const KIND_LABEL: Record<PositionKind, string> = {
  past: '과거', present: '현재', future: '미래의 가능성', cause: '원인', obstacle: '장애물', inner: '내면의 심리',
  external: '외부 환경', other: '상대방의 입장(상징)', advice: '조언', outcome: '결과의 가능성', goal: '바라는 것', hope: '희망과 두려움', choice: '선택지',
};

export const SPREADS: Record<SpreadId, Spread> = {
  one: { id: 'one', name: '한 장 리딩', desc: '지금 가장 필요한 메시지 하나', positions: [{ label: '핵심 메시지', kind: 'present', hint: '질문에 대한 지금의 핵심' }] },
  three: { id: 'three', name: '과거 · 현재 · 미래', desc: '흐름을 시간 순서로 읽기', positions: [
    { label: '과거', kind: 'past', hint: '지금 상황의 바탕이 된 흐름' },
    { label: '현재', kind: 'present', hint: '지금 일어나고 있는 일' },
    { label: '미래의 가능성', kind: 'future', hint: '이대로 흘러갈 때의 방향' },
  ] },
  sao: { id: 'sao', name: '상황 · 장애물 · 조언 · 결과', desc: '문제를 풀어 가는 네 장', positions: [
    { label: '현재 상황', kind: 'present', hint: '문제의 현재 모습' },
    { label: '장애물', kind: 'obstacle', hint: '앞을 막고 있는 것' },
    { label: '조언', kind: 'advice', hint: '도움이 되는 태도와 행동' },
    { label: '결과의 가능성', kind: 'outcome', hint: '조언을 따를 때의 방향' },
  ] },
  choice: { id: 'choice', name: '두 갈래 선택', desc: 'A와 B 중 고민될 때', positions: [
    { label: '지금의 나', kind: 'present', hint: '선택 앞에 선 지금의 상태' },
    { label: 'A를 택하면', kind: 'choice', hint: '첫 번째 선택지의 흐름' },
    { label: 'B를 택하면', kind: 'choice', hint: '두 번째 선택지의 흐름' },
    { label: '조언', kind: 'advice', hint: '선택할 때 기억할 것' },
  ] },
  relation: { id: 'relation', name: '관계 리딩', desc: '나와 상대, 관계의 흐름', positions: [
    { label: '나의 마음', kind: 'inner', hint: '이 관계에서 나의 속마음' },
    { label: '상대의 입장(상징)', kind: 'other', hint: '상대의 입장을 상징적으로 본 모습' },
    { label: '관계의 현재', kind: 'present', hint: '두 사람 사이의 지금' },
    { label: '장애물', kind: 'obstacle', hint: '관계를 막고 있는 것' },
    { label: '조언', kind: 'advice', hint: '관계를 위해 필요한 것' },
    { label: '결과의 가능성', kind: 'outcome', hint: '이대로 갈 때의 방향' },
  ] },
  celtic: { id: 'celtic', name: '켈틱 크로스', desc: '웨이트가 소개한 열 장 배열', positions: [
    { label: '현재 상황', kind: 'present', hint: '질문을 둘러싼 지금의 중심' },
    { label: '가로막는 것', kind: 'obstacle', hint: '현재를 가로지르는 힘' },
    { label: '의식적 목표', kind: 'goal', hint: '바라고 생각하는 것' },
    { label: '근본 원인', kind: 'cause', hint: '문제의 뿌리' },
    { label: '지나간 과거', kind: 'past', hint: '지나가고 있는 흐름' },
    { label: '가까운 미래', kind: 'future', hint: '곧 다가올 흐름' },
    { label: '나 자신', kind: 'inner', hint: '이 문제 속 나의 태도' },
    { label: '주변 환경', kind: 'external', hint: '사람들과 환경의 영향' },
    { label: '희망과 두려움', kind: 'hope', hint: '기대와 걱정이 걸린 곳' },
    { label: '결과의 가능성', kind: 'outcome', hint: '이 흐름의 도착점' },
  ] },
};

// ---------- 질문 분석 ----------
const TOPIC_WORDS: [TopicKey, RegExp][] = [
  ['partner', /속마음|마음이 어떤|날 어떻게|나를 어떻게|생각하는지|좋아하는지|좋아할까|날 좋아|나를 좋아|그 사람 마음|그사람 마음|상대 마음|관심 있|호감|진심일까|마음이 있을까|연락이 ?없|연락 ?안/],
  ['reunion', /재회|다시 만|헤어진|전 ?남친|전 ?여친|전 ?애인|연락 ?(이 )?올|돌아올|다시 연락/],
  ['marriage', /결혼|혼인|프러포즈|청혼|상견례|배우자|약혼/],
  ['jobChange', /이직|퇴사|전직|옮길|옮겨|그만둘|그만두|회사를 바꿀/],
  ['business', /사업|창업|가게|매출|장사|자영업|스타트업|쇼핑몰/],
  ['study', /시험|공부|합격|학업|수능|자격증|성적|입시|대학원|유학|편입|고시/],
  ['money', /돈|재물|금전|투자|주식|코인|대출|빚|월급|부업|재테크|수입|로또/],
  ['work', /직장|회사|승진|상사|업무|취업|취직|면접|일자리|커리어|동료와 일|팀장|프로젝트|알바|출근|인사 ?평가/],
  ['love', /연애|사랑|썸|고백|남자 ?친구|여자 ?친구|남친|여친|짝사랑|소개팅|애인|연인|인연|바람|이성|데이트|만남/],
  ['relations', /친구|인간관계|동료|가족|부모|엄마|아빠|형제|자매|시댁|처가|사이가|화해|싸웠|싸움|갈등|서운/],
  ['decision', /할까 말까|선택|결정|어느 ?쪽|둘 중|할지 말지|vs|아니면/i],
];

const CRISIS = /죽고 ?싶|자살|자해|극단적 선택|사라지고 ?싶|살기 ?싫|목숨을 끊|삶을 끝/;

/** 질문의 종류: 언제/왜/어떻게/상대 마음/될까요/선택/그 밖의 고민 */
export type QuestionKind = 'when' | 'why' | 'how' | 'feeling' | 'yesno' | 'choice' | 'open';

export interface QuestionAnalysis {
  text: string;
  kind: QuestionKind;
  topic: TopicKey;
  detected: TopicKey[];
  suggestedSpread: SpreadId;
  yesNo: boolean;
  crisis: boolean;
  notices: string[];
}

export function analyzeQuestion(raw: string): QuestionAnalysis {
  const text = raw.trim().slice(0, 300);
  const detected = TOPIC_WORDS.filter(([, re]) => re.test(text)).map(([k]) => k);
  let topic: TopicKey = detected[0] ?? 'general';
  // '선택'은 다른 주제와 함께 나오면 그 주제를 우선한다.
  if (topic === 'decision' && detected.length > 1) topic = detected[1];
  const isChoice = detected.includes('decision') || /[AaＡ]\s*(와|과|랑|vs)\s*[BbＢ]/.test(text);
  const yesNo = /(할까|될까|올까|있을까|갈까|붙을까|좋을까|맞을까|생길까|까요)\s*\??$/.test(text) || /\?$/.test(text) && /까/.test(text);
  const suggestedSpread: SpreadId = isChoice ? 'choice'
    : ['partner', 'reunion', 'love', 'marriage', 'relations'].includes(topic) ? 'relation'
    : text ? 'sao' : 'three';
  const kind: QuestionKind = !text ? 'open'
    : isChoice ? 'choice'
    : /언제|몇 ?월|몇 ?년|시기|타이밍|얼마나 걸/.test(text) ? 'when'
    : /왜|이유가|원인/.test(text) ? 'why'
    : /어떻게|무엇을|뭘|뭐가 필요|무엇이 필요|방법|어떤 ?(노력|자세|준비)|해야 할까|하면 좋을까/.test(text) ? 'how'
    : topic === 'partner' ? 'feeling'
    : yesNo ? 'yesno' : 'open';
  const notices: string[] = [];
  if (/병|암|수술|건강|아프|진단|치료|임신/.test(text)) notices.push('건강과 관련된 질문은 타로로 판단하지 말고 반드시 의료 전문가와 상담하세요. 타로는 마음을 정리하는 참고로만 봐 주세요.');
  if (/소송|재판|고소|법적|변호사|합의금/.test(text)) notices.push('법적인 문제는 결과를 예측하지 않아요. 중요한 결정은 법률 전문가의 조언을 받으세요.');
  if (/주식|코인|투자|대출|빚|로또|부동산/.test(text)) notices.push('투자나 대출에 대한 결정을 타로에 맡기지 마세요. 카드는 마음가짐에 대한 참고일 뿐 재정 조언이 아니에요.');
  if (yesNo) notices.push('타로는 정해진 예/아니오를 알려 주기보다 지금의 흐름과 선택에 따른 가능성을 보여 줘요.');
  return { text, kind, topic, detected, suggestedSpread, yesNo, crisis: CRISIS.test(text), notices };
}

// ---------- 문장 도우미 ----------
// 숫자로 끝나면 읽는 소리로 받침을 정한다: 0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔 (10은 십)
const DIGIT_BATCHIM = '0136780';
const DIGIT_RIEUL = '178';
function hasBatchim(word: string): boolean {
  const ch = word.trim().replace(/[)'"’”\]]+$/, '').slice(-1);
  if (/[0-9]/.test(ch)) return DIGIT_BATCHIM.includes(ch);
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return false;
  return code % 28 !== 0;
}
/** 받침에 맞는 조사: josa('사랑', '이/가') → '사랑이' */
export function josa(word: string, pair: '이/가' | '은/는' | '을/를' | '과/와' | '이에요/예요' | '으로/로'): string {
  const [withB, withoutB] = pair.split('/');
  if (pair === '으로/로') {
    const last = word.trim().replace(/[)'"’”\]]+$/, '').slice(-1);
    const code = last.charCodeAt(0) - 0xac00;
    const rieul = DIGIT_RIEUL.includes(last) || (code >= 0 && code <= 11171 && code % 28 === 8);
    return word + (hasBatchim(word) && !rieul ? withB : withoutB);
  }
  return word + (hasBatchim(word) ? withB : withoutB);
}

// ---------- 카드 해석 ----------
export interface DrawnCard { id: string; reversed: boolean }

export interface CardReading {
  position: SpreadPosition;
  card: CardData;
  reversed: boolean;
  revType?: RevType;
  revTypeLabel?: string;
  revTypeDesc?: string;
  keywords: string[];
  positionText: string;
  topicText?: string;
  symbolNote: string;
  numberNote: string;
  elementNote: string;
}

const REV_PREF: Record<PositionKind, RevType[]> = {
  past: ['unresolved', 'release', 'internal'],
  present: [],
  future: ['delay', 'release', 'blocked'],
  outcome: ['delay', 'release', 'blocked'],
  cause: ['unresolved', 'blocked', 'resist', 'excess'],
  obstacle: ['blocked', 'resist', 'excess', 'lacking'],
  inner: ['internal', 'resist', 'lacking'],
  other: ['internal', 'resist', 'blocked'],
  hope: ['internal', 'resist'],
  goal: ['lacking', 'internal'],
  advice: ['internal', 'release', 'lacking'],
  external: ['blocked', 'delay', 'excess'],
  choice: ['blocked', 'delay', 'excess'],
};

/** 위치와 카드의 성격에 맞는 역방향 유형을 고른다. 어려운 카드의 역방향은 '벗어나는 과정'을 먼저 살핀다. */
export function chooseRevType(card: CardData, kind: PositionKind): RevType {
  const own = card.revTypes;
  if (card.tone <= -1 && own.includes('release') && ['present', 'future', 'outcome', 'past', 'advice'].includes(kind)) return 'release';
  for (const p of REV_PREF[kind]) if (own.includes(p)) return p;
  return own[0];
}

function positionText(card: CardData, kind: PositionKind, reversed: boolean, rt?: RevType): string {
  const th = card.theme;
  if (!reversed) {
    switch (kind) {
      case 'present': return card.at.present;
      case 'obstacle': return card.at.obstacle;
      case 'advice': return card.at.advice;
      case 'outcome': return card.at.outcome;
      case 'past': return `지나온 흐름에는 ${th}의 기운이 있었어요. 그 경험이 지금 상황의 바탕이 되었어요. ${card.up}`;
      case 'future': return `지금 흐름이 이어지면 ${th}의 방향으로 나아갈 가능성이 커요. ${card.up}`;
      case 'cause': return `이 문제의 뿌리에는 ${josa(th, '이/가')} 있어요. ${card.psych}`;
      case 'inner': return `마음 깊은 곳을 보면 ${th}의 기운이 움직이고 있어요. ${card.psych}`;
      case 'external': return `주변 환경과 사람들은 ${th}의 분위기를 띠고 있어요. ${card.up}`;
      case 'other': return `상대방의 입장을 상징적으로 보면 ${th}의 상태에 가까워요. ${card.psych}`;
      case 'goal': return `의식적으로 바라는 것은 ${josa(th, '이에요/예요')}. 이 카드의 좋은 면은 ${card.positive}`;
      case 'hope': return `기대와 걱정이 함께 걸린 지점은 ${josa(th, '이에요/예요')}. 바라면서도 ${card.negative.replace(/\.$/, '')} 쪽으로 흐를까 걱정하는 마음이 보여요.`;
      case 'choice': return `이 길을 택하면 ${th}의 흐름을 만나요. ${card.up}`;
    }
  }
  const lead = rt ? REV_TYPE_INFO[rt].lead : '';
  switch (kind) {
    case 'present': return `${lead} ${card.rev}`;
    case 'past': return `지나온 흐름에서 ${th}의 기운이 매끄럽게 흐르지 못했어요. ${lead} ${card.rev}`;
    case 'future': return `앞으로의 가능성에서 ${josa(th, '은/는')} 아직 온전히 펼쳐지지 않았어요. ${lead} ${card.rev}`;
    case 'outcome': return `결과의 가능성에서 ${josa(th, '은/는')} 늦게 오거나 다른 형태로 나타날 수 있어요. ${lead} ${card.rev}`;
    case 'cause': return `문제의 뿌리에는 ${josa(th, '과/와')} 관련된 막힘이 있어요. ${lead} ${card.rev}`;
    case 'obstacle': return `${josa(th, '이/가')} 제대로 작동하지 않는 것이 걸림돌이에요. ${lead} ${card.rev}`;
    case 'inner': return `마음속에서 ${josa(th, '과/와')} 관련된 감정이 얽혀 있어요. ${lead} ${card.psych}`;
    case 'external': return `주변 환경에서 ${th}의 흐름이 막혀 있어요. ${lead} ${card.rev}`;
    case 'other': return `상대방의 입장을 상징적으로 보면 ${josa(th, '과/와')} 관련해 마음이 복잡해요. ${lead} ${card.psych}`;
    case 'advice': return `조언 자리의 역방향은 ${josa(th, '을/를')} 밖에서 찾기보다 안에서 다시 점검하라는 뜻이에요. ${lead} 작은 실천으로는 이렇게 해 보세요. ${card.action}`;
    case 'goal': return `바라는 것은 ${th}이지만 아직 마음이 정리되지 않았어요. ${lead}`;
    case 'hope': return `${th}에 대한 기대와 두려움이 엉켜 있어요. ${lead} ${card.psych}`;
    case 'choice': return `이 길을 택하면 ${th}의 흐름이 순탄하지 않을 수 있어요. ${lead} ${card.rev}`;
  }
}

function topicText(card: CardData, topic: TopicKey, kind: PositionKind, reversed: boolean, rt?: RevType): string | undefined {
  if (topic === 'general') return undefined;
  const key: keyof TopicReadings = kind === 'other' && ['love', 'reunion', 'marriage', 'partner'].includes(topic) ? 'partner' : topic;
  const base = card.topics[key];
  if (!reversed) return base;
  return rt === 'release'
    ? `${base} 역방향이라 지금은 힘든 흐름에서 서서히 벗어나는 중이에요.`
    : `${base} 다만 역방향이라 지금은 이 흐름이 '${REV_TYPE_INFO[rt!].ko}' 상태여서 바로 드러나지 않을 수 있어요.`;
}

function elementKeyOf(card: CardData) {
  return card.arcana === 'major' ? MAJOR_INFO[card.rank].elementKey : SUIT_INFO[card.suit!].elementKey;
}
const ELEMENT_KO = { fire: '불', water: '물', air: '공기', earth: '흙' } as const;

export function readCard(d: DrawnCard, position: SpreadPosition, topic: TopicKey): CardReading {
  const card = CARD_BY_ID[d.id];
  const rt = d.reversed ? chooseRevType(card, position.kind) : undefined;
  const numberNote = card.arcana === 'major'
    ? `메이저 ${card.rank}번: ${MAJOR_INFO[card.rank].number}.`
    : `${NUMBER_INFO[card.rank].ko}: ${NUMBER_INFO[card.rank].meaning}.`;
  const elementNote = card.arcana === 'major'
    ? `황금여명회 대응: ${MAJOR_INFO[card.rank].attribution} (${ELEMENT_KO[MAJOR_INFO[card.rank].elementKey]}의 성질).`
    : `${SUIT_INFO[card.suit!].ko}(${SUIT_INFO[card.suit!].element}): ${SUIT_INFO[card.suit!].nature}.`;
  return {
    position, card, reversed: d.reversed, revType: rt,
    revTypeLabel: rt && REV_TYPE_INFO[rt].ko, revTypeDesc: rt && REV_TYPE_INFO[rt].desc,
    keywords: d.reversed ? card.keywords.rev : card.keywords.up,
    positionText: positionText(card, position.kind, d.reversed, rt).replace(/\s+/g, ' ').trim(),
    topicText: topicText(card, topic, position.kind, d.reversed, rt),
    symbolNote: `${card.scene} ${card.palette}`,
    numberNote, elementNote,
  };
}

// ---------- 조합 분석 ----------
export interface Finding { kind: 'strengthen' | 'tension' | 'transform' | 'pattern' | 'flow' | 'element'; title: string; text: string; cards: string[] }

const FRIENDLY: Record<string, string[]> = { fire: ['air'], air: ['fire'], water: ['earth'], earth: ['water'] };
const OPPOSED: Record<string, string> = { fire: 'water', water: 'fire', air: 'earth', earth: 'air' };

export function analyzeCombination(readings: CardReading[], spread: Spread): Finding[] {
  const out: Finding[] = [];
  const cards = readings.map((r) => r.card);
  const n = cards.length;
  if (n < 2) return out;
  const name = (c: CardData) => c.ko;

  // 1) 정해진 조합 (현대 상담 관행)
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = cards[i].id, b = cards[j].id;
    const rule = PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
    if (rule) out.push({ kind: rule.kind, title: `${name(cards[i])} + ${name(cards[j])}: ${rule.title}`, text: rule.text, cards: [a, b] });
  }

  // 2) 메이저 비율
  const majors = cards.filter((c) => c.arcana === 'major').length;
  if (majors / n >= 0.5 && n >= 3) out.push({ kind: 'pattern', title: `메이저 아르카나 ${majors}장`, text: '큰 흐름을 뜻하는 메이저 카드가 많아요. 일상의 작은 일보다 삶의 방향이 바뀌는 중요한 시기이며, 내 힘만으로 조절하기 어려운 흐름도 함께 작용하고 있어요.', cards: cards.filter((c) => c.arcana === 'major').map((c) => c.id) });
  else if (majors === 0 && n >= 3) out.push({ kind: 'pattern', title: '메이저 아르카나 없음', text: '모두 마이너 카드예요. 운명적인 큰 흐름보다는 일상의 선택과 노력으로 충분히 바꿀 수 있는 문제라는 뜻이에요.', cards: [] });

  // 3) 슈트 분포
  const minors = cards.filter((c) => c.suit);
  const bySuit = new Map<string, CardData[]>();
  for (const c of minors) bySuit.set(c.suit!, [...(bySuit.get(c.suit!) ?? []), c]);
  for (const [suit, list] of bySuit) {
    if (list.length >= 2 && list.length / n >= 0.4) {
      const s = SUIT_INFO[suit as keyof typeof SUIT_INFO];
      out.push({ kind: 'pattern', title: `${s.ko}(${s.element}) ${list.length}장`, text: `${s.domain}의 영역이 이 질문의 중심이에요. ${josa(s.nature, '이/가')} 강하게 작용하지만, 지나치면 ${josa(s.shadow, '으로/로')} 기울 수 있어요.`, cards: list.map((c) => c.id) });
    }
  }
  if (n >= 6) {
    const missing = (['wands', 'cups', 'swords', 'pentacles'] as const).filter((s) => !bySuit.has(s));
    if (missing.length === 1) {
      const s = SUIT_INFO[missing[0]];
      out.push({ kind: 'pattern', title: `${s.ko}(${s.element})의 부재`, text: `${s.domain}의 기운이 보이지 않아요. 이 부분을 의식적으로 보완하면 균형이 잡혀요.`, cards: [] });
    }
  }

  // 4) 숫자의 반복과 흐름
  const byRank = new Map<number, CardData[]>();
  for (const c of minors) byRank.set(c.rank, [...(byRank.get(c.rank) ?? []), c]);
  for (const [rank, list] of byRank) {
    if (list.length >= 2) out.push({ kind: 'pattern', title: `${NUMBER_INFO[rank].ko} ${list.length}장 반복`, text: `같은 숫자가 겹쳐 '${NUMBER_INFO[rank].meaning}'라는 주제가 강조돼요.`, cards: list.map((c) => c.id) });
  }
  const courts = minors.filter((c) => c.rank >= 11);
  if (courts.length >= 2) out.push({ kind: 'pattern', title: `궁정 카드 ${courts.length}장`, text: '사람을 뜻하는 카드가 여럿 나왔어요. 이 문제에는 여러 사람의 성격과 태도, 혹은 내가 가진 여러 모습이 영향을 주고 있어요.', cards: courts.map((c) => c.id) });
  const stages = minors.filter((c) => c.rank <= 10).map((c) => NUMBER_INFO[c.rank].stage);
  if (stages.length >= 3) {
    const cnt = { begin: 0, middle: 0, complete: 0 };
    stages.forEach((s) => cnt[s]++);
    const top = (Object.entries(cnt) as [keyof typeof cnt, number][]).sort((a, b) => b[1] - a[1])[0];
    if (top[1] / stages.length >= 0.6) {
      const t = { begin: '시작 단계(1~3)의 숫자가 많아요. 일이 아직 초반이며 씨앗을 심는 시기예요.', middle: '중간 단계(4~6)의 숫자가 많아요. 안정과 흔들림을 오가며 균형을 잡는 과정이에요.', complete: '마무리 단계(7~10)의 숫자가 많아요. 일이 끝을 향하고 있으며 평가와 정리가 필요한 시기예요.' };
      out.push({ kind: 'pattern', title: '숫자가 보여 주는 진행 단계', text: t[top[0]], cards: [] });
    }
  }

  // 5) 역방향 비율
  const revCount = readings.filter((r) => r.reversed).length;
  if (n >= 3 && revCount / n >= 0.5) out.push({ kind: 'pattern', title: `역방향 ${revCount}장`, text: '역방향이 많아요. 상황이 나쁘다는 뜻이라기보다 에너지가 안으로 향하거나 막혀 있다는 신호예요. 겉으로 움직이기 전에 마음과 상황을 먼저 정리할 때예요.', cards: readings.filter((r) => r.reversed).map((r) => r.card.id) });

  // 6) 원소의 상호작용 (이웃한 카드)
  const ordered = spread.id === 'three' || spread.id === 'sao' || spread.id === 'choice';
  const elemPairs: [number, number][] = [];
  if (ordered) for (let i = 0; i + 1 < n; i++) elemPairs.push([i, i + 1]);
  else if (spread.id === 'celtic' && n === 10) elemPairs.push([0, 1], [0, 9]);
  else if (spread.id === 'relation' && n === 6) elemPairs.push([0, 1]);
  for (const [i, j] of elemPairs) {
    const ea = elementKeyOf(cards[i]), eb = elementKeyOf(cards[j]);
    if (OPPOSED[ea] === eb) out.push({ kind: 'element', title: `${name(cards[i])}(${ELEMENT_KO[ea]}) · ${name(cards[j])}(${ELEMENT_KO[eb]})`, text: `서로 맞서는 원소가 이웃해 있어 두 카드의 힘이 서로를 약하게 만들어요. ${josa(readings[i].position.label, '과/와')} ${readings[j].position.label} 사이에 긴장이 있으니 둘을 조율하는 노력이 필요해요.`, cards: [cards[i].id, cards[j].id] });
    else if (FRIENDLY[ea]?.includes(eb) || ea === eb) out.push({ kind: 'element', title: `${name(cards[i])}(${ELEMENT_KO[ea]}) · ${name(cards[j])}(${ELEMENT_KO[eb]})`, text: `서로 돕는 원소가 이웃해 있어 ${readings[i].position.label}에서 ${josa(readings[j].position.label, '으로/로')} 기운이 자연스럽게 이어져요.`, cards: [cards[i].id, cards[j].id] });
  }

  // 7) 주제 꼬리표로 본 강화와 긴장 (정해진 조합이 없는 쌍)
  const scored: Finding[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (out.some((f) => f.cards.length === 2 && f.cards.includes(cards[i].id) && f.cards.includes(cards[j].id) && f.kind !== 'element')) continue;
    const shared = cards[i].tags.filter((t) => cards[j].tags.includes(t));
    const opp = OPPOSED_TAGS.find(([x, y]) => (cards[i].tags.includes(x) && cards[j].tags.includes(y)) || (cards[i].tags.includes(y) && cards[j].tags.includes(x)));
    if (shared.length >= 2) scored.push({ kind: 'strengthen', title: `${name(cards[i])} + ${name(cards[j])}: 서로를 강화`, text: `두 카드가 모두 '${shared.slice(0, 2).map((t) => TAG_KO[t]).join("', '")}'의 기운을 담고 있어 이 주제가 크게 강조돼요.`, cards: [cards[i].id, cards[j].id] });
    else if (opp) {
      const [x, y] = cards[i].tags.includes(opp[0]) ? opp : [opp[1], opp[0]] as [Tag, Tag];
      scored.push({ kind: 'tension', title: `${name(cards[i])} ↔ ${name(cards[j])}: 맞서는 기운`, text: `${name(cards[i])}의 '${TAG_KO[x]}', ${name(cards[j])}의 '${TAG_KO[y]}', 두 기운이 서로 다른 방향을 가리켜요. 두 힘 사이의 균형점을 찾는 것이 이 질문의 과제예요.`, cards: [cards[i].id, cards[j].id] });
    }
  }
  out.push(...scored.slice(0, n >= 6 ? 4 : 2));

  // 8) 흐름 (시간·결과 위치의 분위기 변화)
  const tone = (r: CardReading) => r.card.tone * (r.reversed ? (r.revType === 'release' ? 0.5 : 0.6) : 1) + (r.reversed && r.card.tone < 0 && r.revType === 'release' ? 1 : 0);
  const start = readings.find((r) => r.position.kind === 'past') ?? readings.find((r) => r.position.kind === 'present');
  const end = readings.find((r) => r.position.kind === 'outcome') ?? readings.find((r) => r.position.kind === 'future');
  if (start && end && start !== end) {
    const d = tone(end) - tone(start);
    const text = d >= 1.5 ? `${start.position.label}의 ${name(start.card)}에서 ${end.position.label}의 ${josa(name(end.card), '으로/로')} 갈수록 분위기가 밝아져요. 지금의 어려움은 지나가는 과정이에요.`
      : d <= -1.5 ? `${start.position.label}보다 ${end.position.label}의 분위기가 무거워요. 지금 흐름을 그대로 두기보다 조언 카드의 방향으로 조정할 필요가 있어요.`
      : `${start.position.label}에서 ${end.position.label}까지 분위기가 크게 바뀌지 않아요. 큰 반전보다 지금의 흐름이 이어지는 모습이에요.`;
    out.push({ kind: 'flow', title: '전체 흐름의 방향', text, cards: [start.card.id, end.card.id] });
  }
  return out;
}

// ---------- 종합 ----------
export interface Reading {
  question: QuestionAnalysis;
  topic: TopicKey;
  spread: Spread;
  cards: CardReading[];
  findings: Finding[];
  summary: string[];
  advice: string[];
  cautions: string[];
  lean?: { label: string; text: string };
}

export function buildReading(question: QuestionAnalysis, topic: TopicKey, spread: Spread, drawn: DrawnCard[]): Reading {
  const cards = spread.positions.map((p, i) => readCard(drawn[i], p, topic));
  const findings = analyzeCombination(cards, spread);
  const center = cards.find((r) => r.position.kind === 'present') ?? cards[0];
  const end = cards.find((r) => r.position.kind === 'outcome') ?? cards.find((r) => r.position.kind === 'future');
  const adv = cards.find((r) => r.position.kind === 'advice');
  const obs = cards.find((r) => r.position.kind === 'obstacle');

  const summary: string[] = [];
  const subject = question.text ? `"${question.text}"라는 질문에` : `${TOPIC_LABEL[topic]}에 대해`;
  summary.push(`${subject} 중심으로 나온 카드는 ${center.position.label}의 ${center.reversed ? `${center.card.ko}(역방향)이에요` : josa(center.card.ko, '이에요/예요').replace(/[.]$/, '')}. ${center.reversed ? `${center.card.theme}의 기운이 '${center.revTypeLabel}' 상태로 나타나고 있어요.` : `지금은 ${center.card.theme}의 기운이 중심에 있어요.`}`);
  if (obs) summary.push(`가장 큰 걸림돌은 ${obs.card.ko}${obs.reversed ? '(역방향)' : ''} 카드가 보여 주는 ${obs.reversed ? `${obs.card.theme}의 막힘이에요` : josa(obs.card.theme, '이에요/예요')}.`);
  const top = findings.filter((f) => f.kind !== 'element').slice(0, 2);
  for (const f of top) summary.push(f.text);
  if (spread.id === 'choice' && cards.length === 4) {
    const [, a, b] = cards;
    const sa = a.card.tone * (a.reversed ? 0.5 : 1), sb = b.card.tone * (b.reversed ? 0.5 : 1);
    summary.push(Math.abs(sa - sb) < 1
      ? `A(${a.card.ko})와 B(${b.card.ko})의 흐름은 크게 차이 나지 않아요. 어느 쪽이 더 나은가보다 내가 무엇을 더 소중히 여기는지가 기준이 돼요.`
      : `${sa > sb ? `A(${a.card.ko})` : `B(${b.card.ko})`} 쪽의 흐름이 더 순조롭게 보여요. 다만 다른 쪽에서 배울 점도 함께 살펴보세요.`);
  }
  if (end) summary.push(`${end.position.label}에는 ${end.card.ko}${end.reversed ? '(역방향)' : ''} 카드가 나왔어요. ${end.reversed ? `${end.card.theme}의 흐름이 늦어지거나 다른 형태로 올 수 있어요.` : `${end.card.theme}의 방향으로 흘러갈 가능성이 커요.`} 이는 정해진 미래가 아니라 지금의 흐름이 이어질 때의 가능성이에요.`);

  const advice: string[] = [];
  if (adv) advice.push(adv.reversed ? adv.positionText : adv.card.at.advice);
  advice.push((adv ?? center).card.action);
  if (end && end.card.id !== (adv ?? center).card.id) advice.push(end.card.action);

  const cautions = [...new Set(cards.filter((r) => r.card.tone < 0 || r.reversed).map((r) => r.card.caution))].slice(0, 3);
  cautions.push(...question.notices);

  let lean: Reading['lean'];
  if (question.yesNo) {
    const w = (r: CardReading) => (r.position.kind === 'outcome' || r.position.kind === 'future' ? 2 : 1) * r.card.tone * (r.reversed ? 0.5 : 1);
    const s = cards.reduce((acc, r) => acc + w(r), 0) / cards.reduce((acc, r) => acc + (r.position.kind === 'outcome' || r.position.kind === 'future' ? 2 : 1), 0);
    lean = s >= 0.8 ? { label: '긍정적인 흐름이 우세해요', text: '카드 전반이 원하는 방향을 지지하고 있어요. 조언을 함께 실천하면 가능성이 더 커져요.' }
      : s <= -0.5 ? { label: '신중함이 필요한 흐름이에요', text: '지금 그대로는 어려움이 있어요. 걸림돌과 조언 카드를 먼저 살펴 방향을 조정해 보세요.' }
      : { label: '조건에 따라 달라지는 흐름이에요', text: '긍정과 어려움이 섞여 있어요. 결과는 앞으로의 선택과 행동에 따라 달라져요.' };
  }
  return { question, topic, spread, cards, findings, summary, advice, cautions, lean };
}

/** AI 상담 문장 생성에 넘기는 간결한 구조 데이터 (카드 의미는 데이터베이스의 문장 그대로) */
export function readingForAI(r: Reading) {
  return {
    question: r.question.text, topic: TOPIC_LABEL[r.topic], spread: r.spread.name,
    cards: r.cards.map((c) => ({
      position: c.position.label, positionKind: KIND_LABEL[c.position.kind], card: `${c.card.ko} (${c.card.en})`,
      orientation: c.reversed ? `역방향 - ${c.revTypeLabel}` : '정방향', keywords: c.keywords, meaning: c.positionText, topicMeaning: c.topicText,
      imagery: c.card.scene, waite: c.reversed ? c.card.waite.rev : c.card.waite.up,
    })),
    combination: r.findings.map((f) => `${f.title}: ${f.text}`),
    ruleSummary: r.summary, advice: r.advice, cautions: r.cautions, lean: r.lean?.label,
  };
}
