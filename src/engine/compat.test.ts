import { describe, expect, it } from 'vitest';
import { compatibility, isStemCombine, stemRelation } from './compat';
import { calculateSaju } from './saju';

const mk = (y: number, m: number, d: number, g: 'male' | 'female') =>
  calculateSaju({ calendar: 'solar', year: y, month: m, day: d, hour: null, minute: null, gender: g, longitude: 126.98 });

describe('궁합', () => {
  it('천간합과 생극', () => {
    expect(isStemCombine(0, 5)).toBe(true); // 갑기
    expect(isStemCombine(3, 8)).toBe(true); // 정임
    expect(stemRelation(0, 2)).toEqual({ type: '상생', giver: 'a' }); // 갑목 → 병화
    expect(stemRelation(2, 0)).toEqual({ type: '상생', giver: 'b' });
    expect(stemRelation(0, 1).type).toBe('비화');
    expect(stemRelation(0, 4).type).toBe('상극'); // 갑목 극 무토
  });
  it('점수 범위·대칭성', () => {
    const people = [mk(1990, 5, 15, 'female'), mk(1988, 11, 2, 'male'), mk(1995, 2, 20, 'male'), mk(2000, 8, 8, 'female')];
    for (const a of people) for (const b of people) {
      const r = compatibility(a, b);
      expect(r.score).toBeGreaterThanOrEqual(45);
      expect(r.score).toBeLessThanOrEqual(98);
      expect(compatibility(b, a).score).toBe(r.score);
    }
  });
});
