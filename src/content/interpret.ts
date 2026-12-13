// 계산 결과(원국)만을 입력으로 사용하는 규칙 기반 풀이. AI가 사주를 새로 만들지 않는다.
import { ELEMENTS, HIDDEN_STEMS, STEM_ELEMENT, type Element } from '../engine/constants';
import { dayMasterStrength, elementBalance, tenGod } from '../engine/analysis';
import { yearGanzhi, type Pillar, type SajuResult } from '../engine/saju';
import { DAY_MASTER } from './dayMaster';
import { ELEMENT_TEXT } from './elements';
import { GOD_FLOW, GROUP_OF, GROUP_TEXT, type GodGroup } from './tenGods';

const ORDER: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];
const next = (e: Element, n: number) => ORDER[(ORDER.indexOf(e) + n + 5) % 5];

export function godGroupStrength(r: SajuResult): Record<GodGroup, number> {
  const out: Record<GodGroup, number> = { self: 0, output: 0, wealth: 0, power: 0, resource: 0 };
  const ds = r.day.stem;
  const ps: [Pillar, number, boolean][] = [[r.year, 1, false], [r.month, 2, false], [r.day, 1, true]];
  if (r.hour) ps.push([r.hour, 1, false]);
  for (const [p, w, isDay] of ps) {
    if (!isDay) out[GROUP_OF[tenGod(ds, p.stem)]] += 1;
    const hs = HIDDEN_STEMS[p.branch];
    const total = hs.reduce((a, [, d]) => a + d, 0);
    for (const [s, d] of hs) out[GROUP_OF[tenGod(ds, s)]] += (w * d) / total;
  }
  const sum = Object.values(out).reduce((a, b) => a + b, 0);
  for (const k of Object.keys(out) as GodGroup[]) out[k] = Math.round((out[k] / sum) * 1000) / 10;
  return out;
}

export interface Report {
  dayMaster: (typeof DAY_MASTER)[number] & { element: Element };
  balance: ReturnType<typeof elementBalance>;
  strength: ReturnType<typeof dayMasterStrength>;
  /** 균형을 위해 보완하면 좋은 오행 (억부 관점의 간이 판단) */
  helpful: Element[];
  helpfulReason: string;
  groups: Record<GodGroup, number>;
  strongGroup: GodGroup;
  weakGroup: GodGroup;
  elementAdvice: { element: Element; kind: 'lack' | 'excess'; text: string }[];
  years: { year: number; pillar: Pillar; god: string; text: string }[];
  currentDaewoonIndex: number;
}

export function buildReport(r: SajuResult, now = new Date()): Report {
  const balance = elementBalance(r);
  const strength = dayMasterStrength(r, balance);
  const me = STEM_ELEMENT[r.day.stem];

  // 억부(抑扶) 간이 판단: 신강하면 일간의 힘을 빼는 식상·재성·관성, 신약하면 돕는 인성·비겁
  let candidates: Element[];
  let helpfulReason: string;
  if (strength.level === '신강') {
    candidates = [next(me, 1), next(me, 2), next(me, 3)];
    helpfulReason = '일간을 돕는 기운이 강한 편이라, 힘을 밖으로 쓰게 해주는 기운이 균형에 도움이 돼요.';
  } else if (strength.level === '신약') {
    candidates = [next(me, -1), me];
    helpfulReason = '일간을 돕는 기운이 약한 편이라, 나를 받쳐주는 기운이 균형에 도움이 돼요.';
  } else {
    candidates = [...ELEMENTS];
    helpfulReason = '일간의 힘이 지나치지도 부족하지도 않은 편이라, 원국에서 가장 약한 기운을 보완하면 좋아요.';
  }
  const helpful = [...candidates].sort((a, b) => balance.strength[a] - balance.strength[b]).slice(0, 2);

  const groups = godGroupStrength(r);
  const gk = Object.keys(groups) as GodGroup[];
  const strongGroup = gk.reduce((a, b) => (groups[b] > groups[a] ? b : a));
  const weakGroup = gk.reduce((a, b) => (groups[b] < groups[a] ? b : a));

  const elementAdvice: Report['elementAdvice'] = [];
  for (const e of ELEMENTS) {
    if (balance.counts[e] === 0 || balance.strength[e] < 8)
      elementAdvice.push({ element: e, kind: 'lack', text: ELEMENT_TEXT[e].lackText });
    else if (balance.strength[e] >= 35) elementAdvice.push({ element: e, kind: 'excess', text: ELEMENT_TEXT[e].excessText });
  }

  const thisYear = now.getFullYear();
  const years = [thisYear, thisYear + 1].map((y) => {
    const p = yearGanzhi(y);
    const god = tenGod(r.day.stem, p.stem);
    return { year: y, pillar: p, god, text: GOD_FLOW[god] };
  });

  const age = thisYear - r.solarDate.year;
  let currentDaewoonIndex = -1;
  r.daewoon.cycles.forEach((c, i) => {
    if (age >= c.startAge && age < c.startAge + 10) currentDaewoonIndex = i;
  });

  return {
    dayMaster: { ...DAY_MASTER[r.day.stem], element: me },
    balance, strength, helpful, helpfulReason, groups, strongGroup, weakGroup, elementAdvice, years, currentDaewoonIndex,
  };
}

export { GROUP_TEXT, ELEMENT_TEXT };
