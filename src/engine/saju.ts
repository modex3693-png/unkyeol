// 사주팔자(四柱八字) 계산 엔진.
// 원칙: 연주·월주는 절기의 '절대 시각'과 비교하고, 일주·시주는 출생지의 태양시로 정한다.
import KoreanLunarCalendar from 'korean-lunar-calendar';
import { fromCycle, mod, stemIsYang, toCycle } from './constants';
import { ipchunOf, sajuMonthIndex, surroundingJie } from './solarTerms';
import { equationOfTimeMinutes, koreanClockToUtc } from './timezone';

export type Gender = 'male' | 'female';
/**
 * 자시(23~01시) 처리 기준
 * - 'standard': 23시부터 다음 날 일주로 본다 (자시 일주 변경, 전통 방식)
 * - 'split': 야자시·조자시 구분. 23~24시는 당일 일주를 유지하고 시주만 다음 날 기준 자시로 본다.
 */
export type ZasiRule = 'standard' | 'split';
/**
 * 시간 보정 기준
 * - 'mean': 경도 차이만 보정 (지방평균태양시)
 * - 'apparent': 경도 + 균시차 보정 (진태양시)
 * - 'none': 보정하지 않음 (시계 시각 그대로)
 */
export type TimeCorrection = 'mean' | 'apparent' | 'none';

export interface BirthInput {
  calendar: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  /** 음력 윤달 여부 */
  leapMonth?: boolean;
  /** 시각을 모르면 null */
  hour: number | null;
  minute: number | null;
  gender: Gender;
  /** 출생지 경도 (동경, 도) */
  longitude: number;
  zasi?: ZasiRule;
  correction?: TimeCorrection;
}

export interface Pillar {
  stem: number;
  branch: number;
  cycle: number;
}

export interface SajuResult {
  input: Required<Omit<BirthInput, 'leapMonth' | 'hour' | 'minute'>> & {
    leapMonth: boolean;
    hour: number | null;
    minute: number | null;
  };
  solarDate: { year: number; month: number; day: number };
  lunarDate: { year: number; month: number; day: number; leap: boolean } | null;
  /** 출생 순간 (UTC ms). 시각을 모르면 그날 정오로 가정 */
  birthUtcMs: number;
  /** 보정된 태양시 (분 단위 차이 포함) */
  solarTime: { year: number; month: number; day: number; hour: number; minute: number; correctionMinutes: number } | null;
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  timeUnknown: boolean;
  daewoon: Daewoon;
  notes: string[];
}

export interface DaewoonCycle {
  index: number;
  /** 시작 나이(만) */
  startAge: number;
  startYear: number;
  pillar: Pillar;
}
export interface Daewoon {
  forward: boolean;
  /** 대운 시작 나이 (만 나이, 소수) */
  startAgeExact: number;
  startAge: number;
  cycles: DaewoonCycle[];
}

const pillarFromCycle = (cycle: number): Pillar => ({ ...fromCycle(cycle), cycle: mod(cycle, 60) });
const pillar = (stem: number, branch: number): Pillar => ({ stem, branch, cycle: toCycle(stem, branch) });

/** 율리우스 일수(그레고리력, 정오 기준 정수) */
export function julianDayNumber(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

/** 양력 날짜의 일진 */
export const dayPillarOf = (y: number, m: number, d: number) => pillarFromCycle(julianDayNumber(y, m, d) + 49);

/** 연주: 입춘 기준 */
export function yearPillarAt(utcMs: number, civilYear: number): Pillar {
  const y = utcMs < ipchunOf(civilYear) ? civilYear - 1 : civilYear;
  return pillarFromCycle(y - 4); // 서기 4년 = 갑자년
}

/** 월주: 절(節) 기준, 연간에 따라 오호둔(五虎遁) */
export function monthPillarAt(utcMs: number, yearStem: number): Pillar {
  const idx = sajuMonthIndex(utcMs); // 0=인월
  const firstStem = mod((yearStem % 5) * 2 + 2, 10);
  return pillar(mod(firstStem + idx, 10), mod(2 + idx, 12));
}

/** 시주: 일간에 따라 오서둔(五鼠遁) */
export function hourPillarOf(dayStem: number, hour: number, minute: number): Pillar {
  const branch = mod(Math.floor((hour * 60 + minute + 60) / 120), 12);
  const stem = mod((dayStem % 5) * 2 + branch, 10);
  return pillar(stem, branch);
}

export function lunarToSolar(y: number, m: number, d: number, leap: boolean) {
  const cal = new KoreanLunarCalendar();
  if (!cal.setLunarDate(y, m, d, leap)) return null;
  const s = cal.getSolarCalendar();
  return { year: s.year, month: s.month, day: s.day };
}

export function solarToLunar(y: number, m: number, d: number) {
  const cal = new KoreanLunarCalendar();
  if (!cal.setSolarDate(y, m, d)) return null;
  const l = cal.getLunarCalendar();
  return { year: l.year, month: l.month, day: l.day, leap: !!l.intercalation };
}

function addMinutesToCivil(y: number, m: number, d: number, hh: number, mm: number, delta: number) {
  const t = new Date(Date.UTC(y, m - 1, d, hh, mm) + Math.round(delta * 60000));
  return {
    year: t.getUTCFullYear(),
    month: t.getUTCMonth() + 1,
    day: t.getUTCDate(),
    hour: t.getUTCHours(),
    minute: t.getUTCMinutes(),
  };
}

export class SajuInputError extends Error {}

export function calculateSaju(raw: BirthInput): SajuResult {
  const input = {
    ...raw,
    leapMonth: !!raw.leapMonth,
    zasi: raw.zasi ?? 'standard',
    correction: raw.correction ?? 'mean',
  } as SajuResult['input'];
  const notes: string[] = [];

  // 1) 양력 날짜 확정
  let solarDate: { year: number; month: number; day: number };
  let lunarDate: SajuResult['lunarDate'];
  if (input.calendar === 'lunar') {
    const s = lunarToSolar(input.year, input.month, input.day, input.leapMonth);
    if (!s) throw new SajuInputError('존재하지 않는 음력 날짜예요. 윤달 여부와 날짜를 확인해 주세요.');
    solarDate = s;
    lunarDate = { year: input.year, month: input.month, day: input.day, leap: input.leapMonth };
  } else {
    const t = new Date(Date.UTC(input.year, input.month - 1, input.day));
    if (t.getUTCMonth() + 1 !== input.month || t.getUTCDate() !== input.day)
      throw new SajuInputError('존재하지 않는 날짜예요.');
    solarDate = { year: input.year, month: input.month, day: input.day };
    lunarDate = solarToLunar(input.year, input.month, input.day);
  }
  if (solarDate.year < 1900 || solarDate.year > 2050) throw new SajuInputError('1900년부터 2050년까지 지원해요.');

  const timeUnknown = input.hour === null || input.minute === null;

  // 2) 출생 순간(UTC)
  const clockH = timeUnknown ? 12 : input.hour!;
  const clockM = timeUnknown ? 0 : input.minute!;
  const tz = koreanClockToUtc(solarDate.year, solarDate.month, solarDate.day, clockH, clockM);
  const birthUtcMs = tz.utcMs;
  if (!timeUnknown) {
    if (tz.dst) notes.push('출생 당시 서머타임이 시행 중이어서 1시간을 빼고 계산했어요.');
    if (tz.ambiguous) notes.push('서머타임이 끝나던 날이라 같은 시각이 두 번 있었어요. 서머타임 시각으로 보고 계산했어요.');
    if (tz.nonexistent) notes.push('서머타임이 시작되며 건너뛴 시각이에요. 표준시로 보고 계산했어요.');
    const std = tz.offsetSeconds - (tz.dst ? 3600 : 0);
    if (std === 30600) notes.push('당시 한국 표준시는 동경 127.5도 기준(UTC+8:30)이었어요.');
  }

  // 3) 연주·월주: 절기 절대 시각 기준
  const year = yearPillarAt(birthUtcMs, solarDate.year);
  const month = monthPillarAt(birthUtcMs, year.stem);
  if (timeUnknown) {
    const jie = surroundingJie(birthUtcMs);
    const dayStart = koreanClockToUtc(solarDate.year, solarDate.month, solarDate.day, 0, 0).utcMs;
    const dayEnd = dayStart + 86400000;
    for (const [t, name] of [[jie.prev, jie.prevName], [jie.next, jie.nextName]] as const) {
      if (t >= dayStart && t < dayEnd)
        notes.push(`태어난 날에 ${name} 절기가 바뀌어요. 태어난 시각에 따라 월주${name === '입춘' ? '와 연주' : ''}가 달라질 수 있어요.`);
    }
  }

  // 4) 일주·시주: 태양시 기준
  let day: Pillar;
  let hour: Pillar | null = null;
  let solarTime: SajuResult['solarTime'] = null;
  if (timeUnknown) {
    day = dayPillarOf(solarDate.year, solarDate.month, solarDate.day);
    notes.push('태어난 시간을 몰라 시주를 제외한 세 기둥(삼주)으로 분석해요.');
  } else {
    const offsetMin = tz.offsetSeconds / 60;
    let correction = 0;
    if (input.correction !== 'none') {
      // 시계 시각 → UTC → 출생지 지방평균시
      correction = input.longitude * 4 - offsetMin;
      if (input.correction === 'apparent') correction += equationOfTimeMinutes(birthUtcMs);
    }
    const st = addMinutesToCivil(solarDate.year, solarDate.month, solarDate.day, clockH, clockM, correction);
    solarTime = { ...st, correctionMinutes: correction };
    const isLateZasi = st.hour === 23;
    if (isLateZasi && input.zasi === 'standard') {
      const next = addMinutesToCivil(st.year, st.month, st.day, 0, 0, 1440);
      day = dayPillarOf(next.year, next.month, next.day);
      hour = hourPillarOf(day.stem, st.hour, st.minute);
    } else if (isLateZasi && input.zasi === 'split') {
      day = dayPillarOf(st.year, st.month, st.day);
      const nextDayStem = mod(day.stem + 1, 10);
      hour = hourPillarOf(nextDayStem, st.hour, st.minute);
      notes.push('야자시(밤 11시~자정)에 태어나 일주는 당일, 시주는 다음 날 기준으로 계산했어요.');
    } else {
      day = dayPillarOf(st.year, st.month, st.day);
      hour = hourPillarOf(day.stem, st.hour, st.minute);
    }
  }

  const daewoon = calculateDaewoon(birthUtcMs, year.stem, input.gender, month, solarDate.year);
  return { input, solarDate, lunarDate, birthUtcMs, solarTime, year, month, day, hour, timeUnknown, daewoon, notes };
}

/**
 * 대운: 양남음녀는 순행, 음남양녀는 역행.
 * 시작 나이는 출생부터 다음(순행) 또는 이전(역행) 절까지의 시간을 3일=1년으로 환산.
 */
export function calculateDaewoon(birthUtcMs: number, yearStem: number, gender: Gender, month: Pillar, birthYear: number): Daewoon {
  const forward = stemIsYang(yearStem) === (gender === 'male');
  const jie = surroundingJie(birthUtcMs);
  const diffMs = forward ? jie.next - birthUtcMs : birthUtcMs - jie.prev;
  const days = diffMs / 86400000;
  const startAgeExact = days / 3;
  const startAge = Math.max(1, Math.round(startAgeExact));
  const cycles: DaewoonCycle[] = [];
  for (let i = 1; i <= 10; i++) {
    const c = month.cycle + (forward ? i : -i);
    const age = startAge + (i - 1) * 10;
    cycles.push({ index: i, startAge: age, startYear: birthYear + age, pillar: pillarFromCycle(c) });
  }
  return { forward, startAgeExact, startAge, cycles };
}

/** 특정 연도의 세운(歲運) 간지 */
export const yearGanzhi = (year: number) => pillarFromCycle(year - 4);
