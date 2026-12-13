import { describe, expect, it } from 'vitest';
import { DECK } from '../content/tarot';
import { analyzeQuestion, buildReading, chooseRevType, josa, SPREADS, type SpreadId } from './tarotReading';
import { seededRng, shuffleDeck } from './tarot';

describe('질문 분석', () => {
  it('주제를 알아낸다', () => {
    expect(analyzeQuestion('헤어진 전 남친과 재회할 수 있을까요?').topic).toBe('reunion');
    expect(analyzeQuestion('그 사람 속마음이 궁금해요').topic).toBe('partner');
    expect(analyzeQuestion('지금 회사에서 이직해도 될까?').topic).toBe('jobChange');
    expect(analyzeQuestion('A회사와 B회사 중 어디로 갈까 선택이 어려워요').suggestedSpread).toBe('choice');
    expect(analyzeQuestion('').topic).toBe('general');
  });
  it('위기 표현을 감지한다', () => {
    expect(analyzeQuestion('요즘 죽고 싶어요').crisis).toBe(true);
    expect(analyzeQuestion('시험 합격할까요').crisis).toBe(false);
  });
  it('조사를 받침에 맞춘다', () => {
    expect(josa('사랑', '이/가')).toBe('사랑이');
    expect(josa('바보', '이/가')).toBe('바보가');
    expect(josa('결정', '으로/로')).toBe('결정으로');
    expect(josa('탈출', '으로/로')).toBe('탈출로');
  });
});

describe('리딩 엔진', () => {
  it('모든 배열과 78장 정·역방향에서 빈 문장 없이 리딩을 만든다', () => {
    const spreads = Object.keys(SPREADS) as SpreadId[];
    let k = 0;
    for (const sid of spreads) {
      for (let t = 0; t < 40; t++) {
        const deck = shuffleDeck(78, seededRng(`${sid}-${t}`));
        const sp = SPREADS[sid];
        const drawn = deck.slice(0, sp.positions.length).map((d) => ({ id: DECK[d.id].id, reversed: d.reversed }));
        const q = analyzeQuestion(['', '그 사람 마음이 어떨까요?', '이직할까요?', '돈이 들어올까요'][k++ % 4]);
        const r = buildReading(q, q.topic, sp, drawn);
        expect(r.cards).toHaveLength(sp.positions.length);
        for (const c of r.cards) {
          expect(c.positionText.length).toBeGreaterThan(10);
          expect(c.positionText).not.toMatch(/undefined|null/);
          if (c.reversed) expect(c.revTypeLabel).toBeTruthy();
        }
        expect(r.summary.join(' ')).not.toMatch(/undefined|null/);
        expect(r.advice.length).toBeGreaterThan(0);
      }
    }
  });
  it('어려운 카드의 역방향은 벗어나는 과정을 먼저 본다', () => {
    const tower = DECK.find((c) => c.id === 'maj-16')!;
    expect(chooseRevType(tower, 'outcome')).toBe('release');
  });
  it('알려진 조합을 찾아낸다', () => {
    const r = buildReading(analyzeQuestion(''), 'general', SPREADS.three, [
      { id: 'maj-16', reversed: false }, { id: 'cup-03', reversed: false }, { id: 'maj-17', reversed: false },
    ]);
    expect(r.findings.some((f) => f.title.includes('무너진 자리에 뜨는 별'))).toBe(true);
    expect(r.findings.some((f) => f.kind === 'flow')).toBe(true);
  });
});
