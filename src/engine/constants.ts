// 천간·지지·오행 등 명리학 기본 상수. 모든 인덱스는 0부터 시작한다.

export const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const;
export const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const;
export const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'] as const;

export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export const ELEMENTS: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];
export const ELEMENT_KO: Record<Element, string> = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' };
export const ELEMENT_HANJA: Record<Element, string> = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };

/** 천간 오행: 갑을=목, 병정=화, 무기=토, 경신=금, 임계=수 */
export const STEM_ELEMENT: Element[] = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
/** 지지 오행 */
export const BRANCH_ELEMENT: Element[] = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];

/** 음양: 천간은 짝수 인덱스가 양. 지지는 체(體) 기준으로 짝수 인덱스가 양. */
export const stemIsYang = (s: number) => s % 2 === 0;
export const branchIsYang = (b: number) => b % 2 === 0;

/**
 * 지장간(支藏干). [천간 인덱스, 일수] 순서는 여기(餘氣)·중기(中氣)·정기(正氣).
 * 일수는 널리 쓰이는 월률분야 기준(합계 30일).
 */
export const HIDDEN_STEMS: [number, number][][] = [
  [[8, 10], [9, 20]], // 자: 임 계
  [[9, 9], [7, 3], [5, 18]], // 축: 계 신 기
  [[4, 7], [2, 7], [0, 16]], // 인: 무 병 갑
  [[0, 10], [1, 20]], // 묘: 갑 을
  [[1, 9], [9, 3], [4, 18]], // 진: 을 계 무
  [[4, 7], [6, 7], [2, 16]], // 사: 무 경 병
  [[2, 10], [5, 9], [3, 11]], // 오: 병 기 정
  [[3, 9], [1, 3], [5, 18]], // 미: 정 을 기
  [[4, 7], [8, 7], [6, 16]], // 신: 무 임 경
  [[6, 10], [7, 20]], // 유: 경 신
  [[7, 9], [3, 3], [4, 18]], // 술: 신 정 무
  [[4, 7], [0, 7], [8, 16]], // 해: 무 갑 임
];

export const TEN_GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'] as const;
export type TenGod = (typeof TEN_GODS)[number];

/** 12운성 이름 (장생부터) */
export const TWELVE_STAGES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'] as const;
/** 각 천간의 장생 지지. 양간은 순행, 음간은 역행. */
export const STAGE_START_BRANCH = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

export const ganzhiName = (stem: number, branch: number) => STEMS[stem] + BRANCHES[branch];
export const ganzhiHanja = (stem: number, branch: number) => STEMS_HANJA[stem] + BRANCHES_HANJA[branch];
/** 60갑자 인덱스(0=갑자)를 천간·지지로 */
export const fromCycle = (i: number) => ({ stem: ((i % 10) + 10) % 10, branch: ((i % 12) + 12) % 12 });
/** 천간·지지를 60갑자 인덱스로 */
export const toCycle = (stem: number, branch: number) => {
  for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
  throw new Error('유효하지 않은 간지 조합');
};
export const mod = (n: number, m: number) => ((n % m) + m) % m;
