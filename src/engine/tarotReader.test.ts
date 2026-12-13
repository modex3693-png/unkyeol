import { describe, expect, it } from 'vitest';
import { DECK } from '../content/tarot';
import { seededRng, shuffleDeck } from './tarot';
import { analyzeQuestion, buildReading, SPREADS, type SpreadId } from './tarotReading';
import { buildScript } from './tarotReader';

const QS = ['그 사람과 다시 연락이 될까요?', '올해 시험에 합격하려면 무엇이 필요할까요?', 'A와 B 중 어떤 선택이 나에게 맞을까요?', '', '이직해도 괜찮을까요?'];
const SP: SpreadId[] = ['one', 'three', 'sao', 'choice', 'relation', 'celtic'];

describe('상담가 대본', () => {
  it('모든 배열·질문에서 빈 문장이나 undefined가 없다', () => {
    for (let seed = 1; seed <= 40; seed++) for (const sp of SP) for (const q of QS) {
      const a = analyzeQuestion(q);
      const spread = SPREADS[sp];
      const deck = shuffleDeck(DECK.length, seededRng(String(seed * 31 + sp.length)), 0.35);
      const drawn = spread.positions.map((_, i) => ({ id: DECK[deck[i].id].id, reversed: deck[i].reversed }));
      const s = buildScript(buildReading(a, a.topic, spread, drawn));
      const all = [s.intro, ...s.cards.flatMap((c) => [c.opening, c.reveal, c.meaning, c.forQuestion ?? '', c.link ?? '']), s.answer.headline, ...s.answer.because, ...s.answer.story, ...s.answer.todo, s.answer.closing].join('\n');
      expect(all).not.toMatch(/undefined|null|NaN/);
      expect(s.cards.length).toBe(spread.positions.length);
      expect(s.answer.headline.length).toBeGreaterThan(10);
    }
  });
});
