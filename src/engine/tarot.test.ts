import { describe, expect, it } from 'vitest';
import { dailyCard, seededRng, shuffleDeck } from './tarot';
import { TAROT } from '../content/tarot';

describe('타로', () => {
  it('22장이 모두 다른 번호로 한 번씩 나온다', () => {
    expect(TAROT.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i));
    for (let k = 0; k < 200; k++) {
      const deck = shuffleDeck(22, seededRng(`t${k}`));
      expect(new Set(deck.map((d) => d.id)).size).toBe(22);
    }
  });
  it('셔플이 한쪽으로 치우치지 않는다', () => {
    const first = new Array(22).fill(0);
    let rev = 0;
    const n = 44000;
    const rng = seededRng('bias');
    for (let k = 0; k < n; k++) {
      const d = shuffleDeck(22, rng)[0];
      first[d.id]++;
      if (d.reversed) rev++;
    }
    for (const c of first) expect(Math.abs(c - n / 22)).toBeLessThan(n / 22 * 0.12);
    expect(Math.abs(rev / n - 0.5)).toBeLessThan(0.02);
  });
  it('오늘의 한 장은 같은 날 같은 결과', () => {
    expect(dailyCard(22, '2026-12-13')).toEqual(dailyCard(22, '2026-12-13'));
    const days = new Set(Array.from({ length: 30 }, (_, i) => dailyCard(22, `2026-12-${i}`).id));
    expect(days.size).toBeGreaterThan(8);
  });
});
