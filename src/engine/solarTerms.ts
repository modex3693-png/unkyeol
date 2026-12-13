// 24절기 계산. 태양의 겉보기 황경을 천문 계산(astronomy-engine, VSOP87 기반)으로 구한다.
import { SearchSunLongitude, SunPosition } from 'astronomy-engine';

export const TERM_NAMES = [
  '춘분', '청명', '곡우', '입하', '소만', '망종', '하지', '소서', '대서', '입추', '처서', '백로',
  '추분', '한로', '상강', '입동', '소설', '대설', '동지', '소한', '대한', '입춘', '우수', '경칩',
] as const; // 황경 0°, 15°, 30° ... 순서

export const termName = (longitude: number) => TERM_NAMES[Math.round(longitude / 15) % 24];

/** 태양 겉보기 황경(도) */
export const sunLongitude = (utcMs: number) => SunPosition(new Date(utcMs)).elon;

/** 지정한 황경에 도달하는 시각(UTC ms). startMs 이후 limitDays 이내에서 찾는다. */
export function findTerm(longitude: number, startMs: number, limitDays = 400): number {
  const t = SearchSunLongitude(longitude, new Date(startMs), limitDays);
  if (!t) throw new Error('절기 계산 실패');
  return t.date.getTime();
}

/** 사주 월(寅월=0 ... 丑월=11)과 그 월을 연 절(節)의 황경 */
export function sajuMonthIndex(utcMs: number): number {
  const lon = sunLongitude(utcMs);
  return Math.floor((((lon - 315) % 360) + 360) % 360 / 30);
}

/** 해당 연도 입춘 시각 */
const ipchunCache = new Map<number, number>();
export const ipchunOf = (year: number) => {
  let t = ipchunCache.get(year);
  if (t === undefined) {
    t = findTerm(315, Date.UTC(year, 0, 15), 40);
    ipchunCache.set(year, t);
  }
  return t;
};

/** 주어진 시각 직전·직후의 절(節) 시각과 이름 */
export function surroundingJie(utcMs: number) {
  const idx = sajuMonthIndex(utcMs);
  const prevLon = (315 + idx * 30) % 360;
  const nextLon = (prevLon + 30) % 360;
  const prev = findTerm(prevLon, utcMs - 40 * 86400000, 40);
  const next = findTerm(nextLon, utcMs, 40);
  return { prev, prevName: termName(prevLon), next, nextName: termName(nextLon) };
}

/** 특정 연도의 24절기 목록 (1월 소한부터) */
export function termsOfYear(year: number) {
  const out: { name: string; longitude: number; utcMs: number }[] = [];
  let t = Date.UTC(year, 0, 1);
  const lon0 = Math.ceil(sunLongitude(t) / 15) * 15;
  for (let i = 0; i < 24; i++) {
    const lon = (lon0 + i * 15) % 360;
    const at = findTerm(lon, t, 40);
    if (new Date(at).getUTCFullYear() > year) break;
    out.push({ name: termName(lon), longitude: lon, utcMs: at });
    t = at + 86400000;
  }
  return out;
}
