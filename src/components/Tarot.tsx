import { useMemo, useState } from 'react';
import { DECK, SUIT_INFO, type CardData, type Suit } from '../content/tarot';
import { dailyCard, localDateKey } from '../engine/tarot';
import { readCard } from '../engine/tarotReading';
import { StarField } from './Celestial';
import CardDetail from './tarot/CardDetail';
import Consult from './tarot/Consult';
import FlipCard, { CardFace } from './TarotCard';

type Mode = 'daily' | 'consult' | 'dict';
const DAILY_KEY = 'unkyeol:tarot-daily';

function Daily({ onOpenCard }: { onOpenCard: (c: CardData) => void }) {
  const today = localDateKey();
  const d = useMemo(() => dailyCard(DECK.length, today), [today]);
  const card = DECK[d.id];
  const [flipped, setFlipped] = useState(() => {
    try { return localStorage.getItem(DAILY_KEY) === today; } catch { return false; }
  });
  const flip = () => {
    setFlipped(true);
    try { localStorage.setItem(DAILY_KEY, today); } catch { /* 무시 */ }
  };
  const r = readCard({ id: card.id, reversed: d.reversed }, { label: '오늘의 카드', kind: 'present', hint: '' }, 'general');
  return (
    <>
      <section className="card lift t-stage">
        <div className="section-label">오늘의 한 장</div>
        <h2>{flipped ? `오늘의 카드는 ${card.ko}` : '카드를 눌러 뒤집어 보세요'}</h2>
        <p className="sub">78장 가운데 오늘 하루를 비춰 줄 한 장이에요. 자정이 지나면 새 카드가 기다려요.</p>
        <div className="t-single">
          <FlipCard card={card} reversed={d.reversed} flipped={flipped} onClick={flipped ? undefined : flip} label="오늘의 카드 뒤집기" />
        </div>
      </section>
      {flipped && (
        <section className="card t-result">
          <article className="t-reading">
            <header>
              <strong>{card.ko}</strong>
              <span className={`t-dir ${d.reversed ? 'rev' : ''}`}>{d.reversed ? '역방향' : '정방향'}</span>
            </header>
            {d.reversed && <p className="rv-revtype"><b>{r.revTypeLabel}</b> {r.revTypeDesc}</p>}
            <div className="t-keys">{r.keywords.map((k) => <span key={k}>{k}</span>)}</div>
            <p>{r.positionText}</p>
            <ul className="t-areas">
              <li><b>연애</b>{card.topics.love}</li>
              <li><b>일</b>{card.topics.work}</li>
              <li><b>재물</b>{card.topics.money}</li>
              <li><b>관계</b>{card.topics.relations}</li>
            </ul>
          </article>
          <div className="t-advice"><small>오늘의 실천</small>{card.action}</div>
          <button className="rv-link" onClick={() => onOpenCard(card)}>이 카드의 상징과 원전 의미 보기</button>
        </section>
      )}
    </>
  );
}

function Dictionary({ onOpenCard }: { onOpenCard: (c: CardData) => void }) {
  const [filter, setFilter] = useState<'major' | Suit>('major');
  const list = DECK.filter((c) => (filter === 'major' ? c.arcana === 'major' : c.suit === filter));
  return (
    <section className="card lift t-stage">
      <div className="section-label">카드 사전</div>
      <h2>78장의 상징과 의미</h2>
      <p className="sub">카드를 누르면 원전 의미, 그림 속 상징, 위치별·주제별 해석을 모두 볼 수 있어요.</p>
      <div className="rel-chips t-topics">
        <button type="button" aria-pressed={filter === 'major'} onClick={() => setFilter('major')}>메이저 22</button>
        {(Object.keys(SUIT_INFO) as Suit[]).map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>{SUIT_INFO[s].ko} 14</button>
        ))}
      </div>
      {filter !== 'major' && <p className="dict-suit">{SUIT_INFO[filter].element}의 슈트 · {SUIT_INFO[filter].domain}</p>}
      <div className="dict-grid">
        {list.map((c) => (
          <button key={c.id} className="dict-item" onClick={() => onOpenCard(c)}>
            <CardFace card={c} />
            <span>{c.ko}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Tarot() {
  const [mode, setMode] = useState<Mode>('consult');
  const [detail, setDetail] = useState<CardData | null>(null);
  return (
    <>
      <section className="result-hero tarot-hero">
        <StarField count={50} seed={33} />
        <p className="meta">라이더-웨이트-스미스 78장</p>
        <h1 className="tarot-title">운결 타로</h1>
        <p className="tarot-lead">질문을 읽고, 카드의 상징과 카드 사이의 관계까지 함께 풀어 드려요.</p>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'consult'} onClick={() => setMode('consult')}>타로 상담</button>
          <button role="tab" aria-selected={mode === 'daily'} onClick={() => setMode('daily')}>오늘의 한 장</button>
          <button role="tab" aria-selected={mode === 'dict'} onClick={() => setMode('dict')}>카드 사전</button>
        </div>
      </section>
      <div className="tarot-body">
        {mode === 'daily' ? <Daily onOpenCard={setDetail} /> : mode === 'dict' ? <Dictionary onOpenCard={setDetail} /> : <Consult onOpenCard={setDetail} />}
        <p className="disclaimer">
          타로는 지금의 마음과 상황을 비춰 보는 성찰의 도구예요. 미래를 확정하지 않으며, 건강·법률·투자 같은 중요한 결정은 전문가와 상의해 주세요.
          카드는 기기 안에서 무작위로 섞여요.
        </p>
      </div>
      {detail && <CardDetail card={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
