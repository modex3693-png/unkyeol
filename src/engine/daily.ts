// 일진(日辰) 기반 날짜별 운세 지표. 규칙을 공개하는 참고용 점수이며 길흉을 단정하지 않는다.
import { BRANCH_ELEMENT, STEM_ELEMENT, mod, type Element, type TenGod } from './constants';
import { tenGod } from './analysis';
import { dayPillarOf, type Pillar, type SajuResult } from './saju';

const SIX_HARMONY: [number, number][] = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const SIX_HARM: [number, number][] = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const TRIAD = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
const pairIn = (list: [number, number][], a: number, b: number) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export type BranchRelation = '육합' | '삼합' | '충' | '해' | null;
export function branchRelation(a: number, b: number): BranchRelation {
  if (a === b) return null;
  if (mod(a - b, 12) === 6) return '충';
  if (pairIn(SIX_HARMONY, a, b)) return '육합';
  if (TRIAD.some((g) => g.includes(a) && g.includes(b))) return '삼합';
  if (pairIn(SIX_HARM, a, b)) return '해';
  return null;
}

export interface DayFortune {
  date: { year: number; month: number; day: number };
  pillar: Pillar;
  god: TenGod;
  relation: BranchRelation;
  score: number;
  areas: { money: number; love: number; work: number; health: number };
  helpfulHit: boolean;
  factors: string[];
}

const clamp = (n: number, lo = 40, hi = 96) => Math.max(lo, Math.min(hi, Math.round(n)));

/**
 * 점수 규칙 (기본 65점)
 * - 일진 천간 오행이 보완 오행이면 +10, 지지 오행이면 +6
 * - 일진 지지와 내 일지: 육합 +7, 삼합 +5, 충 -9, 해 -4
 * - 십성별 가감은 분야 점수에만 반영
 */
export function dayFortune(r: SajuResult, helpful: Element[], y: number, m: number, d: number): DayFortune {
  const p = dayPillarOf(y, m, d);
  const god = tenGod(r.day.stem, p.stem);
  const rel = branchRelation(p.branch, r.day.branch);
  const factors: string[] = [];
  let s = 65;
  const stemHelp = helpful.includes(STEM_ELEMENT[p.stem]);
  const branchHelp = helpful.includes(BRANCH_ELEMENT[p.branch]);
  if (stemHelp) { s += 10; factors.push('오늘의 천간이 나에게 필요한 기운이에요'); }
  if (branchHelp) { s += 6; factors.push('오늘의 지지가 나에게 필요한 기운이에요'); }
  if (rel === '육합') { s += 7; factors.push('오늘의 지지가 내 일지와 합을 이뤄요'); }
  if (rel === '삼합') { s += 5; factors.push('오늘의 지지가 내 일지와 같은 무리(삼합)예요'); }
  if (rel === '충') { s -= 9; factors.push('오늘의 지지가 내 일지와 충을 이뤄 변화가 많은 날이에요'); }
  if (rel === '해') { s -= 4; factors.push('오늘의 지지가 내 일지와 해(害) 관계라 사소한 오해에 주의해요'); }
  const score = clamp(s);

  const female = r.input.gender === 'female';
  const g = (list: TenGod[], v: number) => (list.includes(god) ? v : 0);
  const areas = {
    money: clamp(score + g(['편재', '정재'], 12) + g(['식신'], 6) + g(['겁재'], -8)),
    love: clamp(score + (female ? g(['정관', '편관'], 10) : g(['정재', '편재'], 10)) + g(['식신', '상관'], 5) + (rel === '육합' ? 6 : 0)),
    work: clamp(score + g(['정관', '편관'], 10) + g(['정인', '편인'], 6) + g(['상관'], -5)),
    health: clamp(score + g(['식신', '정인'], 6) + g(['편관'], -8) + (rel === '충' ? -4 : 0)),
  };
  return { date: { year: y, month: m, day: d }, pillar: p, god, relation: rel, score, areas, helpfulHit: stemHelp || branchHelp, factors };
}

/** 오늘부터 n일간의 지표 */
export function upcomingDays(r: SajuResult, helpful: Element[], from: Date, n = 7) {
  const out: DayFortune[] = [];
  for (let i = 0; i < n; i++) {
    const t = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    out.push(dayFortune(r, helpful, t.getFullYear(), t.getMonth() + 1, t.getDate()));
  }
  return out;
}
