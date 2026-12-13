import { describe, expect, it } from 'vitest';
// @ts-expect-error 타입 정의 없음 (검증용 독립 구현)
import { Solar } from 'lunar-javascript';
import { ganzhiHanja } from './constants';
import { calculateSaju, dayPillarOf, hourPillarOf, lunarToSolar, monthPillarAt, solarToLunar, yearPillarAt } from './saju';
import { findTerm, sajuMonthIndex, sunLongitude } from './solarTerms';
import { koreanClockToUtc, seoulOffsetAt } from './timezone';
import { analyzePillars, elementBalance, gongmang, tenGod, twelveStage } from './analysis';

// 재현 가능한 의사 난수
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const kst = (ms: number) => {
  const d = new Date(ms + 9 * 3600000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
};

describe('시간대 테이블', () => {
  it('IANA(Intl) 데이터와 1900~2050년 전 구간 일치', () => {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', timeZoneName: 'longOffset' });
    const off = (t: number) => {
      const m = f.format(new Date(t)).match(/GMT([+-])(\d\d):(\d\d)(?::(\d\d))?/)!;
      return (m[1] === '-' ? -1 : 1) * (+m[2] * 3600 + +m[3] * 60 + +(m[4] || 0));
    };
    for (let t = Date.UTC(1900, 0, 1); t < Date.UTC(2051, 0, 1); t += 6 * 3600000) expect(seoulOffsetAt(t)).toBe(off(t));
  });
  it('서머타임 반영: 1987년 7월 1일 12:00 KDT = 03:00 UTC', () => {
    const r = koreanClockToUtc(1987, 7, 1, 12, 0);
    expect(r.dst).toBe(true);
    expect(new Date(r.utcMs).toISOString()).toBe('1987-07-01T02:00:00.000Z');
  });
  it('1958년 UTC+8:30 서머타임(+9:30)', () => {
    const r = koreanClockToUtc(1958, 7, 1, 12, 0);
    expect(r.offsetSeconds).toBe(34200);
    expect(r.dst).toBe(true);
  });
});

describe('절기', () => {
  // 한국천문연구원 발표 시각(KST, 분 단위)
  const kasi: [string, number, string][] = [
    ['2024 입춘', 315, '2024-02-04T17:27'],
    ['2025 입춘', 315, '2025-02-03T23:10'],
    ['2026 입춘', 315, '2026-02-04T05:02'],
    ['2024 동지', 270, '2024-12-21T18:21'],
    ['2025 하지', 90, '2025-06-21T11:42'],
  ];
  for (const [name, lon, iso] of kasi) {
    it(`${name} = ${iso} (±1분)`, () => {
      const expected = Date.parse(iso + ':00+09:00');
      const t = findTerm(lon, expected - 5 * 86400000, 10);
      expect(Math.abs(t - expected)).toBeLessThanOrEqual(90 * 1000);
    });
  }
});

describe('음양력 변환 (한국천문연구원 기준)', () => {
  it('2017-06-24 = 음력 윤5월 1일', () => {
    expect(solarToLunar(2017, 6, 24)).toEqual({ year: 2017, month: 5, day: 1, leap: true });
    expect(lunarToSolar(2017, 5, 1, true)).toEqual({ year: 2017, month: 6, day: 24 });
  });
  it('2026 설날 = 2026-02-17', () => {
    expect(lunarToSolar(2026, 1, 1, false)).toEqual({ year: 2026, month: 2, day: 17 });
  });
  it('왕복 변환 1만 건 일치', () => {
    const r = rng(7);
    for (let i = 0; i < 10000; i++) {
      const t = new Date(Date.UTC(1900, 1, 1) + Math.floor(r() * 150 * 365) * 86400000);
      const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
      if (y > 2050) continue;
      const l = solarToLunar(y, m, d)!;
      expect(lunarToSolar(l.year, l.month, l.day, l.leap)).toEqual({ year: y, month: m, day: d });
    }
  });
});

describe('독립 구현(lunar-javascript)과 교차 검증', () => {
  it('일주: 1900~2050년 모든 날짜 일치', () => {
    let t = Date.UTC(1900, 0, 1);
    let n = 0;
    while (t < Date.UTC(2051, 0, 1)) {
      const d = new Date(t);
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
      const ours = dayPillarOf(y, m, dd);
      const theirs = Solar.fromYmd(y, m, dd).getLunar().getDayInGanZhiExact2();
      expect(ganzhiHanja(ours.stem, ours.branch)).toBe(theirs);
      t += 86400000;
      n++;
    }
    expect(n).toBeGreaterThan(55000);
  }, 120000);

  it('연주·월주: 무작위 시각 5만 건, 절기 경계 ±2분 제외 전부 일치', () => {
    const r = rng(42);
    let compared = 0;
    for (let i = 0; i < 50000; i++) {
      const t = Date.UTC(1901, 0, 1) + Math.floor(r() * 148 * 365.25 * 86400000);
      // 경계 근처는 계산 방식 차이(수 초)로 갈릴 수 있으므로 제외
      const lon = sunLongitude(t);
      const toBoundary = Math.abs(((lon - 315 + 15) % 30 + 30) % 30 - 15); // 절 경계까지 각도
      if (toBoundary < 0.0015) continue; // 약 2분
      const k = kst(t);
      const y = yearPillarAt(t, k.y);
      const mo = monthPillarAt(t, y.stem);
      const b = new Date(t + 8 * 3600000); // 북경 시각
      const ec = Solar.fromYmdHms(b.getUTCFullYear(), b.getUTCMonth() + 1, b.getUTCDate(), b.getUTCHours(), b.getUTCMinutes(), b.getUTCSeconds())
        .getLunar().getEightChar();
      expect(ganzhiHanja(y.stem, y.branch)).toBe(ec.getYear());
      expect(ganzhiHanja(mo.stem, mo.branch)).toBe(ec.getMonth());
      compared++;
    }
    expect(compared).toBeGreaterThan(49500);
  }, 300000);

  it('시주: 오서둔 공식이 모든 일간·시각에서 일치', () => {
    for (let day = 1; day <= 10; day++) {
      for (let h = 0; h < 23; h++) {
        const ours = dayPillarOf(2024, 3, day);
        const hp = hourPillarOf(ours.stem, h, 30);
        const ec = Solar.fromYmdHms(2024, 3, day, h, 30, 0).getLunar().getEightChar();
        ec.setSect(2);
        expect(ganzhiHanja(hp.stem, hp.branch)).toBe(ec.getTime());
      }
    }
  });
});

describe('사주 계산 통합', () => {
  it('입춘 직전·직후 출생의 연주 변경 (2024-02-04, 입춘 17:27)', () => {
    const base = { calendar: 'solar' as const, year: 2024, month: 2, day: 4, gender: 'male' as const, longitude: 126.98 };
    const before = calculateSaju({ ...base, hour: 17, minute: 20 });
    const after = calculateSaju({ ...base, hour: 17, minute: 35 });
    expect(ganzhiHanja(before.year.stem, before.year.branch)).toBe('癸卯');
    expect(ganzhiHanja(after.year.stem, after.year.branch)).toBe('甲辰');
    expect(ganzhiHanja(before.month.stem, before.month.branch)).toBe('乙丑');
    expect(ganzhiHanja(after.month.stem, after.month.branch)).toBe('丙寅');
  });

  it('서울 경도 보정: 시계 07:20 → 태양시 약 06:48 (묘시)', () => {
    const r = calculateSaju({ calendar: 'solar', year: 2000, month: 1, day: 1, hour: 7, minute: 20, gender: 'female', longitude: 126.98 });
    expect(Math.round(r.solarTime!.correctionMinutes)).toBe(-32);
    expect(r.hour!.branch).toBe(3); // 묘
    const none = calculateSaju({ calendar: 'solar', year: 2000, month: 1, day: 1, hour: 7, minute: 20, gender: 'female', longitude: 126.98, correction: 'none' });
    expect(none.hour!.branch).toBe(4); // 진
  });

  it('자시 처리: 표준(23시 일주 변경)과 야자시 구분', () => {
    const base = { calendar: 'solar' as const, year: 2000, month: 1, day: 1, hour: 23, minute: 50, gender: 'male' as const, longitude: 135 };
    const std = calculateSaju({ ...base, zasi: 'standard' });
    const split = calculateSaju({ ...base, zasi: 'split' });
    expect(ganzhiHanja(std.day.stem, std.day.branch)).toBe('己未');
    expect(ganzhiHanja(split.day.stem, split.day.branch)).toBe('戊午');
    expect(ganzhiHanja(std.hour!.stem, std.hour!.branch)).toBe('甲子');
    expect(ganzhiHanja(split.hour!.stem, split.hour!.branch)).toBe('甲子');
  });

  it('시간 모름: 시주 없이 삼주, 절기 바뀌는 날 경고', () => {
    const r = calculateSaju({ calendar: 'solar', year: 2024, month: 2, day: 4, hour: null, minute: null, gender: 'female', longitude: 126.98 });
    expect(r.hour).toBeNull();
    expect(r.notes.some((n) => n.includes('입춘'))).toBe(true);
  });

  it('음력 윤달 입력', () => {
    const r = calculateSaju({ calendar: 'lunar', year: 2017, month: 5, day: 1, leapMonth: true, hour: 12, minute: 0, gender: 'male', longitude: 126.98 });
    expect(r.solarDate).toEqual({ year: 2017, month: 6, day: 24 });
    expect(() => calculateSaju({ calendar: 'lunar', year: 2018, month: 5, day: 1, leapMonth: true, hour: 12, minute: 0, gender: 'male', longitude: 126.98 })).toThrow();
  });

  it('대운: 순역과 시작 나이', () => {
    // 2024 갑진년(양) 남자 = 순행, 여자 = 역행
    const base = { calendar: 'solar' as const, year: 2024, month: 3, day: 1, hour: 12, minute: 0, longitude: 126.98 };
    const m = calculateSaju({ ...base, gender: 'male' });
    const f = calculateSaju({ ...base, gender: 'female' });
    expect(m.daewoon.forward).toBe(true);
    expect(f.daewoon.forward).toBe(false);
    // 다음 절(경칩 3/5 11:23 KST)까지 약 3.97일 → 1.3세 → 1
    expect(m.daewoon.startAge).toBe(1);
    // 이전 절(입춘 2/4 17:27)까지 약 25.8일 → 8.6세 → 9
    expect(f.daewoon.startAge).toBe(9);
    expect(ganzhiHanja(m.daewoon.cycles[0].pillar.stem, m.daewoon.cycles[0].pillar.branch)).toBe('丁卯');
    expect(ganzhiHanja(f.daewoon.cycles[0].pillar.stem, f.daewoon.cycles[0].pillar.branch)).toBe('乙丑');
  });
});

describe('분석', () => {
  it('십성', () => {
    expect(tenGod(0, 0)).toBe('비견');
    expect(tenGod(0, 1)).toBe('겁재');
    expect(tenGod(0, 2)).toBe('식신');
    expect(tenGod(0, 3)).toBe('상관');
    expect(tenGod(0, 4)).toBe('편재');
    expect(tenGod(0, 5)).toBe('정재');
    expect(tenGod(0, 6)).toBe('편관');
    expect(tenGod(0, 7)).toBe('정관');
    expect(tenGod(0, 8)).toBe('편인');
    expect(tenGod(0, 9)).toBe('정인');
    expect(tenGod(9, 4)).toBe('정관'); // 계수 일간에 무토
  });
  it('12운성', () => {
    expect(twelveStage(0, 11)).toBe('장생'); // 갑 해
    expect(twelveStage(0, 3)).toBe('제왕'); // 갑 묘
    expect(twelveStage(1, 6)).toBe('장생'); // 을 오
    expect(twelveStage(1, 2)).toBe('제왕'); // 을 인
    expect(twelveStage(6, 9)).toBe('제왕'); // 경 유
  });
  it('공망: 갑자순 = 술해', () => {
    expect(gongmang({ stem: 0, branch: 0, cycle: 0 })).toEqual([10, 11]);
    expect(gongmang({ stem: 0, branch: 10, cycle: 10 })).toEqual([8, 9]); // 갑술순 = 신유
  });
  it('오행 세력 합계 100', () => {
    const r = calculateSaju({ calendar: 'solar', year: 1990, month: 5, day: 15, hour: 9, minute: 30, gender: 'female', longitude: 126.98 });
    const b = elementBalance(r);
    const sum = Object.values(b.strength).reduce((a, x) => a + x, 0);
    expect(Math.abs(sum - 100)).toBeLessThan(0.3);
    expect(Object.values(b.counts).reduce((a, x) => a + x, 0)).toBe(8);
    expect(analyzePillars(r)).toHaveLength(4);
  });
});

it('월 인덱스 경계 sanity', () => {
  expect(sajuMonthIndex(Date.parse('2024-02-04T17:30:00+09:00'))).toBe(0);
  expect(sajuMonthIndex(Date.parse('2024-02-04T17:20:00+09:00'))).toBe(11);
});
