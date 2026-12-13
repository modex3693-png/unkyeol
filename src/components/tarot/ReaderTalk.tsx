import { useEffect, useRef } from 'react';
import type { CardData } from '../../content/tarot';
import type { CardReading } from '../../engine/tarotReading';
import type { CardTalk, ReaderAnswer } from '../../engine/tarotReader';
import { CardFace } from '../TarotCard';

/** 상담가의 말풍선. 잠깐 '…'을 보여 준 뒤 글이 나타난다. */
function Bubble({ children, className = '', focus }: { children: React.ReactNode; className?: string; focus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    const t = setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 1100);
    return () => clearTimeout(t);
  }, [focus]);
  return (
    <div ref={ref} className={`rd-row ${className}`}>
      <div className="rd-avatar" aria-hidden="true">✦</div>
      <div className="rd-bubble">
        <span className="rd-typing" aria-hidden="true"><i /><i /><i /></span>
        <div className="rd-text">{children}</div>
      </div>
    </div>
  );
}

export function IntroBubble({ text }: { text: string }) {
  return <Bubble className="rd-intro"><p>{text}</p></Bubble>;
}

export function CardBubble({ talk, reading, index, focus, onOpenCard }: { talk: CardTalk; reading: CardReading; index: number; focus: boolean; onOpenCard: (c: CardData) => void }) {
  return (
    <Bubble focus={focus}>
      <div className="rd-card-head">
        <button className="rd-thumb" onClick={() => onOpenCard(reading.card)} aria-label={`${reading.card.ko} 카드 정보 보기`}>
          <CardFace card={reading.card} reversed={reading.reversed} />
        </button>
        <div>
          <span className="rd-pos">{index + 1}. {reading.position.label}</span>
          <strong>{reading.card.ko}</strong>
          <span className={`t-dir ${reading.reversed ? 'rev' : ''}`}>{reading.reversed ? `역방향 · ${reading.revTypeLabel}` : '정방향'}</span>
        </div>
      </div>
      <p className="rd-muted">{talk.opening}</p>
      <p>{talk.reveal}</p>
      {talk.forQuestion && <p className="rd-q">{talk.forQuestion}</p>}
      {talk.link && <p className="rd-link">{talk.link}</p>}
      <p className="rd-base"><b>이 자리에서 카드의 기본 뜻</b> {talk.meaning}</p>
    </Bubble>
  );
}

export function AnswerBubble({ answer, question }: { answer: ReaderAnswer; question: string }) {
  return (
    <Bubble className="rd-answer" focus>
      <small className="rd-answer-label">{question ? '질문에 대한 해답' : '카드가 전하는 해답'}</small>
      {question && <p className="rd-quote">“{question}”</p>}
      <p className="rd-headline">{answer.headline}</p>
      {answer.because.length > 0 && (
        <ul className="rd-because">{answer.because.map((b, i) => <li key={i}>{b}</li>)}</ul>
      )}
      <h4>카드가 들려준 이야기</h4>
      {answer.story.map((s, i) => <p key={i}>{s}</p>)}
      {answer.todo.length > 0 && (
        <>
          <h4>지금 해 볼 것</h4>
          <ol className="rd-todo">{answer.todo.map((t, i) => <li key={i}>{t}</li>)}</ol>
        </>
      )}
      {answer.caution && <p className="rd-caution"><b>조심할 점</b> {answer.caution}</p>}
      <p className="rd-closing">{answer.closing}</p>
    </Bubble>
  );
}
