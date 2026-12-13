import { useEffect, useMemo, useRef, useState } from 'react';
import { TAROT, THREE_POS, TOPIC_LABEL, type TarotCard, type Topic } from '../content/tarot';
import { cryptoRng, dailyCard, localDateKey, shuffleDeck, type Drawn } from '../engine/tarot';
import { StarField } from './Celestial';
import FlipCard, { CardBack } from './TarotCard';

type Mode = 'daily' | 'three';
const DAILY_KEY = 'unkyeol:tarot-daily';
const TOPICS: Topic[] = ['general', 'love', 'money', 'work'];

function topicLine(card: TarotCard, topic: Topic) {
  if (topic === 'love') return card.love;
  if (topic === 'money') return card.money;
  if (topic === 'work') return card.work;
  return null;
}

function Reading({ d, pos, topic }: { d: Drawn; pos?: string; topic: Topic }) {
  const c = TAROT[d.id];
  const tl = topicLine(c, topic);
  return (
    <article className="t-reading">
      <header>
        {pos && <span className="t-pos">{pos}</span>}
        <strong>{c.roman}. {c.name}</strong>
        <span className={`t-dir ${d.reversed ? 'rev' : ''}`}>{d.reversed ? '역방향' : '정방향'}</span>
      </header>
      <div className="t-keys">{c.keywords.map((k) => <span key={k}>{k}</span>)}</div>
      <p>{d.reversed ? c.rev : c.up}</p>
      {tl && (
        <p className="t-topic">
          <b>{TOPIC_LABEL[topic]}</b> {d.reversed ? `막힌 부분이 풀리면 이렇게 흘러가요. ${tl}` : tl}
        </p>
      )}
      {topic === 'general' && !pos && (
        <ul className="t-areas">
          <li><b>연애</b>{c.love}</li>
          <li><b>재물</b>{c.money}</li>
          <li><b>일·학업</b>{c.work}</li>
        </ul>
      )}
    </article>
  );
}

function Daily() {
  const today = localDateKey();
  const d = useMemo(() => dailyCard(TAROT.length, today), [today]);
  const [flipped, setFlipped] = useState(() => {
    try { return localStorage.getItem(DAILY_KEY) === today; } catch { return false; }
  });
  const flip = () => {
    setFlipped(true);
    try { localStorage.setItem(DAILY_KEY, today); } catch { /* 무시 */ }
  };
  const c = TAROT[d.id];
  return (
    <>
      <section className="card lift t-stage">
        <div className="section-label">오늘의 한 장</div>
        <h2>{flipped ? `오늘의 카드는 ${c.name}` : '카드를 눌러 뒤집어 보세요'}</h2>
        <p className="sub">하루에 한 장, 오늘 하루의 흐름을 비춰 주는 카드예요. 자정이 지나면 새 카드가 기다려요.</p>
        <div className="t-single">
          <FlipCard card={c} reversed={d.reversed} flipped={flipped} onClick={flipped ? undefined : flip} label="오늘의 카드 뒤집기" />
        </div>
      </section>
      {flipped && (
        <section className="card t-result">
          <Reading d={d} topic="general" />
          <div className="t-advice"><small>오늘의 조언</small>{c.advice}</div>
        </section>
      )}
    </>
  );
}

function Three() {
  const [topic, setTopic] = useState<Topic>('general');
  const [deck, setDeck] = useState<Drawn[]>(() => shuffleDeck(TAROT.length, cryptoRng));
  const [picked, setPicked] = useState<number[]>([]);
  const [shown, setShown] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // 세 장을 고르면 한 장씩 차례로 뒤집는다.
  useEffect(() => {
    if (shown >= picked.length) return;
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 450 : 650);
    return () => clearTimeout(t);
  }, [picked.length, shown]);

  const done = picked.length === 3 && shown === 3;
  useEffect(() => {
    if (done) setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 500);
  }, [done]);

  const pick = (i: number) => {
    if (picked.length >= 3 || picked.includes(i)) return;
    setPicked((p) => [...p, i]);
  };

  const reshuffle = () => {
    setShuffling(true);
    setPicked([]);
    setShown(0);
    setTimeout(() => {
      setDeck(shuffleDeck(TAROT.length, cryptoRng));
      setShuffling(false);
    }, 700);
  };

  const n = deck.length;
  return (
    <>
      <section className="card lift t-stage">
        <div className="section-label">과거 · 현재 · 미래</div>
        <h2>마음속 질문을 떠올리고 세 장을 골라 주세요</h2>
        <p className="sub">무엇이 궁금한지 고른 뒤, 끌리는 카드를 차례로 누르면 돼요.</p>
        <div className="rel-chips t-topics">
          {TOPICS.map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>{TOPIC_LABEL[t]}</button>
          ))}
        </div>

        <div className={`t-fan ${shuffling ? 'is-shuffling' : ''}`} aria-label="카드 덱">
          {deck.map((_, i) => {
            const mid = (n - 1) / 2;
            const rot = (i - mid) * 3.2;
            const lift = Math.abs(i - mid) ** 2 * 0.22;
            const isPicked = picked.includes(i);
            return (
              <button
                key={i}
                type="button"
                className={`t-fan-card ${isPicked ? 'is-picked' : ''}`}
                style={{ left: `calc(${(i / (n - 1)).toFixed(4)} * (100% - var(--cw)))`, transform: `translateY(${lift}px) rotate(${rot}deg)`, animationDelay: `${(i % 7) * 40}ms` }}
                onClick={() => pick(i)}
                disabled={isPicked || picked.length >= 3 || shuffling}
                aria-label={`${i + 1}번째 카드 고르기`}
              >
                <CardBack />
              </button>
            );
          })}
        </div>

        <div className="t-slots">
          {THREE_POS.map((pos, k) => {
            const idx = picked[k];
            const d = idx === undefined ? null : deck[idx];
            return (
              <div key={pos} className="t-slot">
                {d ? (
                  <FlipCard card={TAROT[d.id]} reversed={d.reversed} flipped={k < shown} />
                ) : (
                  <div className="t-slot-empty">{k + 1}</div>
                )}
                <span>{pos}</span>
              </div>
            );
          })}
        </div>
        <p className="t-hint">
          {picked.length < 3 ? `${3 - picked.length}장 더 골라 주세요` : done ? '카드가 모두 펼쳐졌어요' : '카드를 펼치는 중이에요'}
        </p>
        {picked.length > 0 && <button type="button" className="t-again" onClick={reshuffle}>다시 섞기</button>}
      </section>

      {done && (
        <div ref={resultRef} className="t-three-result">
          <section className="card t-result">
            {picked.map((idx, k) => (
              <Reading key={k} d={deck[idx]} pos={THREE_POS[k]} topic={topic} />
            ))}
            <div className="t-advice"><small>카드가 건네는 조언</small>{TAROT[deck[picked[2]].id].advice}</div>
          </section>
        </div>
      )}
    </>
  );
}

export default function Tarot() {
  const [mode, setMode] = useState<Mode>('daily');
  return (
    <>
      <section className="result-hero tarot-hero">
        <StarField count={50} seed={33} />
        <p className="meta">메이저 아르카나 22장</p>
        <h1 className="tarot-title">운결 타로</h1>
        <p className="tarot-lead">별빛 아래 카드 한 장이 지금 마음에 필요한 이야기를 들려줘요.</p>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'daily'} onClick={() => setMode('daily')}>오늘의 한 장</button>
          <button role="tab" aria-selected={mode === 'three'} onClick={() => setMode('three')}>세 장 펼치기</button>
        </div>
      </section>
      <div className="tarot-body">
        {mode === 'daily' ? <Daily /> : <Three />}
        <p className="disclaimer">
          타로는 지금의 마음을 비춰 보는 놀이이자 성찰의 도구예요. 중요한 결정은 스스로의 판단과 전문가의 조언을 함께 참고해 주세요.
          카드는 기기 안에서 무작위로 섞이며 어떤 정보도 서버로 보내지 않아요.
        </p>
      </div>
    </>
  );
}
