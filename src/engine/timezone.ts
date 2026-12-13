// 한국 표준시 변천사와 서머타임(일광절약시간) 반영.
// 데이터 출처: IANA tz database (Asia/Seoul). 테스트에서 Intl API와 교차 검증한다.

/** [전환 시각(UTC ms), 전환 후 UTC 오프셋(초)] */
const TRANSITIONS: [number, number][] = (
  [
    ['1908-03-31T15:32:08Z', 30600],
    ['1911-12-31T15:30:00Z', 32400],
    ['1948-05-31T15:00:00Z', 36000],
    ['1948-09-12T14:00:00Z', 32400],
    ['1949-04-02T15:00:00Z', 36000],
    ['1949-09-10T14:00:00Z', 32400],
    ['1950-03-31T15:00:00Z', 36000],
    ['1950-09-09T14:00:00Z', 32400],
    ['1951-05-05T15:00:00Z', 36000],
    ['1951-09-08T14:00:00Z', 32400],
    ['1954-03-20T15:00:00Z', 30600],
    ['1955-05-04T15:30:00Z', 34200],
    ['1955-09-08T14:30:00Z', 30600],
    ['1956-05-19T15:30:00Z', 34200],
    ['1956-09-29T14:30:00Z', 30600],
    ['1957-05-04T15:30:00Z', 34200],
    ['1957-09-21T14:30:00Z', 30600],
    ['1958-05-03T15:30:00Z', 34200],
    ['1958-09-20T14:30:00Z', 30600],
    ['1959-05-02T15:30:00Z', 34200],
    ['1959-09-19T14:30:00Z', 30600],
    ['1960-04-30T15:30:00Z', 34200],
    ['1960-09-17T14:30:00Z', 30600],
    ['1961-08-09T15:30:00Z', 32400],
    ['1987-05-09T17:00:00Z', 36000],
    ['1987-10-10T17:00:00Z', 32400],
    ['1988-05-07T17:00:00Z', 36000],
    ['1988-10-08T17:00:00Z', 32400],
  ] as const
).map(([iso, off]) => [Date.parse(iso), off]);

/** 1908년 4월 이전: 서울 지방평균시 +8:27:52 */
const LMT_SEOUL = 30472;
/** 서머타임 여부 판단용 표준 오프셋 */
const isDstOffset = (utcMs: number, off: number) => {
  const y = new Date(utcMs).getUTCFullYear();
  if (y >= 1954 && y <= 1961) return off === 34200;
  return off === 36000;
};

/** 특정 UTC 시각의 한국 공식 시계 오프셋(초) */
export function seoulOffsetAt(utcMs: number): number {
  let off = LMT_SEOUL;
  for (const [t, o] of TRANSITIONS) {
    if (utcMs >= t) off = o;
    else break;
  }
  return off;
}

export interface ClockToUtcResult {
  utcMs: number;
  offsetSeconds: number;
  dst: boolean;
  /** 서머타임 종료로 같은 시각이 두 번 있었던 경우 */
  ambiguous: boolean;
  /** 서머타임 시작으로 존재하지 않는 시각인 경우 */
  nonexistent: boolean;
}

/** 한국 시계로 읽은 날짜·시각을 UTC로 바꾼다. */
export function koreanClockToUtc(y: number, m: number, d: number, hh: number, mm: number): ClockToUtcResult {
  const naive = Date.UTC(y, m - 1, d, hh, mm);
  const candidates = new Set<number>([LMT_SEOUL, ...TRANSITIONS.map(([, o]) => o)]);
  const matches: { utc: number; off: number }[] = [];
  for (const off of candidates) {
    const utc = naive - off * 1000;
    if (seoulOffsetAt(utc) === off) matches.push({ utc, off });
  }
  if (matches.length === 0) {
    // 서머타임 시작으로 건너뛴 시각: 직전 오프셋(표준시)으로 해석
    const off = seoulOffsetAt(naive - 12 * 3600 * 1000);
    const utc = naive - off * 1000;
    return { utcMs: utc, offsetSeconds: off, dst: false, ambiguous: false, nonexistent: true };
  }
  // 중복 시각이면 서머타임 쪽(먼저 온 시각)을 택한다
  matches.sort((a, b) => a.utc - b.utc);
  const pick = matches[0];
  return {
    utcMs: pick.utc,
    offsetSeconds: pick.off,
    dst: isDstOffset(pick.utc, pick.off),
    ambiguous: matches.length > 1,
    nonexistent: false,
  };
}

/** 균시차(분). NOAA 근사식, 오차 약 ±30초. */
export function equationOfTimeMinutes(utcMs: number): number {
  const d = new Date(utcMs);
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((utcMs - start) / 86400000) + 1;
  const hour = d.getUTCHours() + d.getUTCMinutes() / 60;
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hour - 12) / 24);
  return (
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  );
}
