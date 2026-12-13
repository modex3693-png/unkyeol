import { describe, expect, it } from 'vitest';
import { DECK } from './index';

const TOPIC_KEYS = ['love', 'partner', 'reunion', 'marriage', 'work', 'jobChange', 'business', 'money', 'relations', 'study', 'decision'];

describe('타로 데이터베이스', () => {
  it('78장이 빠짐없이, 중복 없이 있다', () => {
    expect(DECK).toHaveLength(78);
    expect(new Set(DECK.map((c) => c.id)).size).toBe(78);
    expect(DECK.filter((c) => c.arcana === 'major').map((c) => c.rank)).toEqual(Array.from({ length: 22 }, (_, i) => i));
    for (const s of ['wands', 'cups', 'swords', 'pentacles']) {
      expect(DECK.filter((c) => c.suit === s).map((c) => c.rank)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    }
  });
  it('모든 카드의 필수 항목이 채워져 있다 (정·역방향 156가지 포함)', () => {
    for (const c of DECK) {
      const strs = [c.ko, c.en, c.theme, c.waite.picture, c.waite.up, c.waite.rev, c.scene, c.palette, c.core, c.up, c.rev, c.positive, c.negative, c.psych, c.caution, c.action,
        c.at.present, c.at.obstacle, c.at.advice, c.at.outcome, ...TOPIC_KEYS.map((k) => (c.topics as unknown as Record<string, string>)[k])];
      for (const s of strs) expect(s, `${c.id}`).toBeTruthy();
      expect(c.keywords.up.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.keywords.rev.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.revTypes.length, c.id).toBeGreaterThan(0);
      expect(c.tags.length, c.id).toBeGreaterThan(0);
      expect(c.tone).toBeGreaterThanOrEqual(-2);
      expect(c.tone).toBeLessThanOrEqual(2);
      expect(Object.keys(c.topics).sort()).toEqual([...TOPIC_KEYS].sort());
    }
  });
});
