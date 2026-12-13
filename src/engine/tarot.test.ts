import { describe, expect, it } from 'vitest';
import { dailyCard, seededRng, shuffleDeck } from './tarot';
import { DECK } from '../content/tarot';

describe('타로', () => {
  it('78장이 모두 한 번씩 나온다', () => {
    expect(DECK).toHaveLength(78);
    for (let k = 0; k < 200; k++) {
      const deck = shuffleDeck(78, seededRng(`t${k}`));
      expect(new Set(deck.map((d) => d.id)).size).toBe(78);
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
