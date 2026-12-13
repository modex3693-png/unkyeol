import { describe, expect, it } from 'vitest';
import { branchRelation, dayFortune, upcomingDays } from './daily';
import { calculateSaju } from './saju';

describe('일진 관계', () => {
  it('충·합·삼합·해', () => {
    expect(branchRelation(0, 6)).toBe('충'); // 자오충
    expect(branchRelation(0, 1)).toBe('육합'); // 자축합
    expect(branchRelation(8, 4)).toBe('삼합'); // 신진
    expect(branchRelation(0, 7)).toBe('해'); // 자미해
    expect(branchRelation(3, 3)).toBeNull();
  });
  it('점수 범위와 7일 목록', () => {
    const r = calculateSaju({ calendar: 'solar', year: 1992, month: 8, day: 21, hour: 14, minute: 30, gender: 'female', longitude: 126.98 });
    const days = upcomingDays(r, ['wood', 'fire'], new Date(2026, 11, 13), 30);
    expect(days).toHaveLength(30);
    for (const d of days) {
      expect(d.score).toBeGreaterThanOrEqual(40);
      expect(d.score).toBeLessThanOrEqual(96);
      for (const v of Object.values(d.areas)) expect(v).toBeGreaterThanOrEqual(40);
    }
    // 같은 입력은 항상 같은 결과
    expect(dayFortune(r, ['wood'], 2026, 12, 13)).toEqual(dayFortune(r, ['wood'], 2026, 12, 13));
  });
});
