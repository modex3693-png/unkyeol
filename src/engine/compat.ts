// 두 사람의 원국을 비교하는 궁합 지표. 점수 규칙을 공개하며, 관계의 좋고 나쁨을 단정하지 않는다.
import { ELEMENTS, STEM_ELEMENT, mod, type Element, type TenGod } from './constants';
import { elementBalance, tenGod } from './analysis';
import { branchRelation, type BranchRelation } from './daily';
import type { SajuResult } from './saju';

const ORDER: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];
const eIdx = (e: Element) => ORDER.indexOf(e);

/** 천간합: 갑기, 을경, 병신, 정임, 무계 */
export const isStemCombine = (a: number, b: number) => mod(a - b, 10) === 5;

export type StemRelation = '천간합' | '상생' | '비화' | '상극';
export function stemRelation(a: number, b: number): { type: StemRelation; giver?: 'a' | 'b' } {
  if (isStemCombine(a, b)) return { type: '천간합' };
  const d = mod(eIdx(STEM_ELEMENT[b]) - eIdx(STEM_ELEMENT[a]), 5);
  if (d === 0) return { type: '비화' };
  if (d === 1) return { type: '상생', giver: 'a' }; // a가 b를 생함
  if (d === 4) return { type: '상생', giver: 'b' };
  return { type: '상극' };
}

export interface CompatResult {
  score: number;
  sub: { communication: number; emotion: number; values: number; complement: number };
  stem: ReturnType<typeof stemRelation>;
  dayBranch: BranchRelation;
  yearBranch: BranchRelation;
  /** a에게 b가 채워주는 오행, b에게 a가 채워주는 오행 */
  aGetsFromB: Element[];
  bGetsFromA: Element[];
  godBtoA: TenGod;
  godAtoB: TenGod;
  factors: { text: string; delta: number }[];
}

const clamp = (n: number, lo = 45, hi = 98) => Math.max(lo, Math.min(hi, Math.round(n)));

/** 상대 원국에서 세력이 15% 이상인 오행 중, 내게 약한(12% 미만) 오행 */
function fills(me: SajuResult, other: SajuResult): Element[] {
  const mb = elementBalance(me), ob = elementBalance(other);
  return ELEMENTS.filter((e) => mb.strength[e] < 12 && ob.strength[e] >= 15);
}

export function compatibility(a: SajuResult, b: SajuResult): CompatResult {
  const factors: CompatResult['factors'] = [];
  let s = 62;
  const stem = stemRelation(a.day.stem, b.day.stem);
  const stemDelta = { 천간합: 14, 상생: 8, 비화: 4, 상극: -6 }[stem.type];
  s += stemDelta;
  factors.push({
    delta: stemDelta,
    text: {
      천간합: '두 사람의 일간이 천간합을 이뤄 서로에게 자연스럽게 끌려요',
      상생: '두 사람의 일간이 상생 관계라 한 사람이 다른 사람을 북돋아 줘요',
      비화: '두 사람의 일간이 같은 오행이라 생각과 속도가 비슷해요',
      상극: '두 사람의 일간이 상극 관계라 서로 다른 방식에서 자극을 주고받아요',
    }[stem.type],
  });

  const dayBranch = branchRelation(a.day.branch, b.day.branch);
  const dbDelta = dayBranch === '육합' ? 10 : dayBranch === '삼합' ? 7 : dayBranch === '충' ? -9 : dayBranch === '해' ? -4 : 0;
  if (dayBranch) {
    s += dbDelta;
    factors.push({
      delta: dbDelta,
      text: {
        육합: '배우자 자리(일지)가 육합이라 생활 속 호흡이 잘 맞아요',
        삼합: '배우자 자리(일지)가 같은 삼합 무리라 목표와 방향이 비슷해요',
        충: '배우자 자리(일지)가 충이라 생활 방식의 차이를 대화로 맞춰가야 해요',
        해: '배우자 자리(일지)가 해(害) 관계라 작은 서운함을 쌓아두지 않는 게 좋아요',
      }[dayBranch],
    });
  }

  const yearBranch = branchRelation(a.year.branch, b.year.branch);
  if (yearBranch === '육합' || yearBranch === '삼합') { s += 4; factors.push({ delta: 4, text: '띠(연지)가 서로 합을 이뤄 첫인상과 분위기가 편안해요' }); }
  if (yearBranch === '충') { s -= 3; factors.push({ delta: -3, text: '띠(연지)가 충이라 처음에는 서로 낯설게 느낄 수 있어요' }); }

  const aGetsFromB = fills(a, b);
  const bGetsFromA = fills(b, a);
  const comp = Math.min(6, aGetsFromB.length * 3) + Math.min(6, bGetsFromA.length * 3);
  if (comp > 0) { s += comp; factors.push({ delta: comp, text: '서로에게 부족한 오행을 상대가 채워줘요' }); }

  const score = clamp(s);
  const godBtoA = tenGod(a.day.stem, b.day.stem);
  const godAtoB = tenGod(b.day.stem, a.day.stem);
  const sub = {
    communication: clamp(score + (stem.type === '비화' ? 8 : stem.type === '상생' ? 5 : stem.type === '상극' ? -6 : 3)),
    emotion: clamp(score + (stem.type === '천간합' ? 10 : 0) + (dayBranch === '육합' ? 6 : dayBranch === '충' ? -6 : 0)),
    values: clamp(score + (dayBranch === '삼합' ? 8 : 0) + (yearBranch === '충' ? -4 : 0) + (stem.type === '비화' ? 4 : 0)),
    complement: clamp(58 + comp * 3 + (stem.type === '상생' ? 6 : 0)),
  };
  return { score, sub, stem, dayBranch, yearBranch, aGetsFromB, bGetsFromA, godBtoA, godAtoB, factors };
}
