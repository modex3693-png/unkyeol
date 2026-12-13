// 사주 원국 분석: 십성, 오행 분포, 지장간, 12운성, 공망.
import {
  BRANCH_ELEMENT, ELEMENTS, HIDDEN_STEMS, STAGE_START_BRANCH, STEM_ELEMENT, TEN_GODS, TWELVE_STAGES,
  mod, stemIsYang, type Element, type TenGod,
} from './constants';
import type { Pillar, SajuResult } from './saju';

const ELEMENT_ORDER: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];
const eIdx = (e: Element) => ELEMENT_ORDER.indexOf(e);

/** 일간 기준 다른 천간의 십성 */
export function tenGod(dayStem: number, other: number): TenGod {
  const diff = mod(eIdx(STEM_ELEMENT[other]) - eIdx(STEM_ELEMENT[dayStem]), 5); // 0 같음, 1 내가 생, 2 내가 극, 3 나를 극, 4 나를 생
  const same = stemIsYang(dayStem) === stemIsYang(other);
  return TEN_GODS[diff * 2 + (same ? 0 : 1)];
}

/** 지지의 정기(본기) 천간 */
export const mainHiddenStem = (branch: number) => HIDDEN_STEMS[branch][HIDDEN_STEMS[branch].length - 1][0];

/** 12운성 */
export function twelveStage(stem: number, branch: number) {
  const start = STAGE_START_BRANCH[stem];
  const step = stemIsYang(stem) ? mod(branch - start, 12) : mod(start - branch, 12);
  return TWELVE_STAGES[step];
}

/** 공망: 일주가 속한 순(旬)에서 빠진 두 지지 */
export function gongmang(day: Pillar): [number, number] {
  const xunStart = day.cycle - (day.cycle % 10);
  const firstBranch = mod(xunStart + 10, 12);
  return [firstBranch, mod(firstBranch + 1, 12)];
}

export interface PillarAnalysis {
  key: 'year' | 'month' | 'day' | 'hour';
  label: string;
  pillar: Pillar;
  stemGod: TenGod | '일간';
  branchGod: TenGod;
  hiddenStems: { stem: number; days: number; god: TenGod }[];
  stage: string;
}

export interface ElementBalance {
  /** 겉으로 드러난 글자 수 (천간+지지) */
  counts: Record<Element, number>;
  /** 지장간 비율과 월령 가중치를 반영한 세력 점수 (합계 100) */
  strength: Record<Element, number>;
  missing: Element[];
  dominant: Element;
  weakest: Element;
}

export function analyzePillars(r: SajuResult): PillarAnalysis[] {
  const ds = r.day.stem;
  const list: [PillarAnalysis['key'], string, Pillar | null][] = [
    ['hour', '시주', r.hour],
    ['day', '일주', r.day],
    ['month', '월주', r.month],
    ['year', '연주', r.year],
  ];
  return list
    .filter((x): x is [PillarAnalysis['key'], string, Pillar] => x[2] !== null)
    .map(([key, label, p]) => ({
      key,
      label,
      pillar: p,
      stemGod: key === 'day' ? ('일간' as const) : tenGod(ds, p.stem),
      branchGod: tenGod(ds, mainHiddenStem(p.branch)),
      hiddenStems: HIDDEN_STEMS[p.branch].map(([s, days]) => ({ stem: s, days, god: tenGod(ds, s) })),
      stage: twelveStage(ds, p.branch),
    }));
}

/**
 * 오행 균형.
 * counts: 천간·지지 글자 수를 그대로 센다(지지는 본래 오행).
 * strength: 천간 1점, 지지는 지장간 일수 비율로 1점을 나누고, 월지는 2배 가중(월령).
 */
export function elementBalance(r: SajuResult): ElementBalance {
  const counts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>;
  const raw = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>;
  const pillars: [Pillar, number][] = [[r.year, 1], [r.month, 2], [r.day, 1]];
  if (r.hour) pillars.push([r.hour, 1]);
  for (const [p, branchWeight] of pillars) {
    counts[STEM_ELEMENT[p.stem]]++;
    counts[BRANCH_ELEMENT[p.branch]]++;
    raw[STEM_ELEMENT[p.stem]] += 1;
    const hs = HIDDEN_STEMS[p.branch];
    const total = hs.reduce((a, [, d]) => a + d, 0);
    for (const [s, d] of hs) raw[STEM_ELEMENT[s]] += (branchWeight * d) / total;
  }
  const sum = ELEMENTS.reduce((a, e) => a + raw[e], 0);
  const strength = Object.fromEntries(ELEMENTS.map((e) => [e, Math.round((raw[e] / sum) * 1000) / 10])) as Record<Element, number>;
  const missing = ELEMENTS.filter((e) => counts[e] === 0);
  const sorted = [...ELEMENTS].sort((a, b) => strength[b] - strength[a]);
  return { counts, strength, missing, dominant: sorted[0], weakest: sorted[sorted.length - 1] };
}

/** 신강·신약 간이 판정: 일간을 돕는 오행(비겁+인성) 세력 비율 */
export function dayMasterStrength(r: SajuResult, b: ElementBalance) {
  const me = STEM_ELEMENT[r.day.stem];
  const mother = ELEMENT_ORDER[mod(eIdx(me) - 1, 5)];
  const support = b.strength[me] + b.strength[mother];
  const level = support >= 55 ? '신강' : support >= 45 ? '중화' : '신약';
  return { support: Math.round(support * 10) / 10, level, me, mother } as const;
}
