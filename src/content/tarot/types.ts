// 타로 카드 데이터베이스의 형태.
// 원칙: 원전(웨이트 1911)에서 온 내용은 waite 필드에만 두고, 그 밖의 해석은 모두 '현대 상담 해석'으로 구분한다.

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type Arcana = 'major' | 'minor';

/** 역방향이 나타내는 에너지 상태. 무조건 부정으로 읽지 않기 위한 분류. */
export type RevType =
  | 'blocked'    // 에너지의 정체
  | 'excess'     // 지나친 에너지
  | 'lacking'    // 부족한 에너지
  | 'internal'   // 내면화된 감정
  | 'delay'      // 상황의 지연
  | 'unresolved' // 해결되지 않은 문제
  | 'resist'     // 변화에 대한 저항
  | 'release';   // 기존 문제에서 벗어나는 과정

/** 카드 조합 분석에 쓰는 주제 꼬리표. */
export type Tag =
  | 'start' | 'end' | 'change' | 'stable' | 'conflict' | 'harmony' | 'love' | 'loss'
  | 'success' | 'struggle' | 'wait' | 'decision' | 'illusion' | 'clarity' | 'freedom' | 'bondage'
  | 'growth' | 'rest' | 'news' | 'travel' | 'money' | 'work' | 'study' | 'power' | 'care' | 'hope' | 'fear' | 'celebrate';

export interface TopicReadings {
  love: string;      // 연애운
  partner: string;   // 상대방의 속마음 (상징적 해석)
  reunion: string;   // 재회운
  marriage: string;  // 결혼운
  work: string;      // 직장운
  jobChange: string; // 이직운
  business: string;  // 사업운
  money: string;     // 재물운
  relations: string; // 인간관계
  study: string;     // 학업운
  decision: string;  // 선택과 결정
}

export interface CardData {
  /** 고유 ID: maj-00 ~ maj-21, wan-01 ~ wan-14 (11 페이지, 12 나이트, 13 퀸, 14 킹) */
  id: string;
  arcana: Arcana;
  suit?: Suit;
  /** 메이저는 0~21, 마이너는 1(에이스)~14(킹) */
  rank: number;
  ko: string;
  en: string;
  /** 카드의 중심 주제를 담은 짧은 명사구 (문장 조립용) */
  theme: string;
  keywords: { up: string[]; rev: string[] };
  /** 웨이트 『The Pictorial Key to the Tarot』(1911)의 그림 설명과 점술적 의미를 우리말로 요약한 것 */
  waite: { picture: string; up: string; rev: string; note?: string };
  scene: string;     // 그림 속 인물과 행동 (현대 상징 해설)
  palette: string;   // 색상과 배경의 상징
  core: string;      // 기본 상징과 의미
  up: string;        // 정방향 해석
  rev: string;       // 역방향 해석
  revTypes: RevType[]; // 이 카드의 역방향에서 주로 나타나는 에너지 상태 (앞쪽이 우선)
  positive: string;
  negative: string;
  psych: string;     // 심리적 의미
  at: { present: string; obstacle: string; advice: string; outcome: string };
  topics: TopicReadings;
  caution: string;
  action: string;
  /** -2(어려움) ~ +2(순조로움). 흐름 분석용 */
  tone: number;
  tags: Tag[];
}
