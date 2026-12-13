import { useState } from 'react';
import { SOURCES, type CardData } from '../../content/tarot';
import { readingForAI, TOPIC_LABEL, type Finding, type Reading } from '../../engine/tarotReading';
import { CardFace } from '../TarotCard';

const KIND_BADGE: Record<Finding['kind'], string> = {
  strengthen: '강화', tension: '긴장', transform: '전환', pattern: '패턴', flow: '흐름', element: '원소',
};

type AiState = { status: 'idle' | 'loading' | 'done' | 'unavailable' | 'error'; text?: string; message?: string };

export default function ReadingView({ reading, onOpenCard, onRestart }: { reading: Reading; onOpenCard: (c: CardData) => void; onRestart: () => void }) {
  const [ai, setAi] = useState<AiState>({ status: 'idle' });

  const askAi = async () => {
    setAi({ status: 'loading' });
    try {
      const res = await fetch('api/tarot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reading: readingForAI(reading) }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.text) setAi({ status: 'done', text: data.text });
      else if (res.status === 503 || res.status === 404 || res.status === 405) setAi({ status: 'unavailable' });
      else if (res.status === 429) setAi({ status: 'error', message: '요청이 많아요. 1분 뒤에 다시 시도해 주세요.' });
      else setAi({ status: 'error', message: data.message ?? 'AI 풀이를 받지 못했어요. 잠시 뒤 다시 시도해 주세요.' });
    } catch {
      setAi({ status: 'unavailable' });
    }
  };

  const r = reading;
  return (
    <div className="rv">
      <section className="card rv-summary t-result">
        <div className="section-label">종합 리딩</div>
        <h2>{r.question.text ? `“${r.question.text}”` : `${TOPIC_LABEL[r.topic]} 리딩`}</h2>
        <p className="sub">{r.spread.name} · 주제: {TOPIC_LABEL[r.topic]}</p>
        {r.lean && <div className="rv-lean"><strong>{r.lean.label}</strong><span>{r.lean.text}</span></div>}
        {r.summary.map((s, i) => <p key={i} className="rv-p">{s}</p>)}
      </section>

      <section className="card t-result">
        <div className="section-label">카드별 해석</div>
        {r.cards.map((c, i) => (
          <article key={i} className="rv-card">
            <button className="rv-thumb" onClick={() => onOpenCard(c.card)} aria-label={`${c.card.ko} 카드 정보 보기`}>
              <CardFace card={c.card} reversed={c.reversed} />
            </button>
            <div className="rv-body">
              <header>
                <span className="t-pos">{i + 1}. {c.position.label}</span>
                <strong>{c.card.ko}</strong>
                <span className={`t-dir ${c.reversed ? 'rev' : ''}`}>{c.reversed ? '역방향' : '정방향'}</span>
              </header>
              <p className="rv-hint">{c.position.hint}</p>
              {c.reversed && <p className="rv-revtype"><b>{c.revTypeLabel}</b> {c.revTypeDesc}</p>}
              <div className="t-keys">{c.keywords.map((k) => <span key={k}>{k}</span>)}</div>
              <p className="rv-p">{c.positionText}</p>
              {c.topicText && <p className="t-topic"><b>{TOPIC_LABEL[r.topic]}</b> {c.topicText}</p>}
              <details className="rv-more">
                <summary>그림 속 상징과 원전 의미</summary>
                <p>{c.symbolNote}</p>
                <p>{c.numberNote} {c.elementNote}</p>
                <p><span className="src-tag src-waite">웨이트 원전</span> {c.reversed ? `역방향: ${c.card.waite.rev}` : `정방향: ${c.card.waite.up}`}</p>
                <button className="rv-link" onClick={() => onOpenCard(c.card)}>이 카드의 전체 정보 보기</button>
              </details>
            </div>
          </article>
        ))}
      </section>

      {r.findings.length > 0 && (
        <section className="card t-result">
          <div className="section-label">카드 조합 분석</div>
          <h2>카드들이 서로 주고받는 이야기</h2>
          <p className="sub">각 카드를 따로 읽은 뒤, 서로 강화하거나 부딪치는 관계를 살폈어요.</p>
          <ul className="rv-findings">
            {r.findings.map((f, i) => (
              <li key={i} className={`f-${f.kind}`}>
                <span className="f-badge">{KIND_BADGE[f.kind]}</span>
                <div><strong>{f.title}</strong><p>{f.text}</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card t-result">
        <div className="section-label">조언과 주의</div>
        <div className="t-advice"><small>카드가 건네는 조언</small>{r.advice.map((a, i) => <p key={i}>{a}</p>)}</div>
        {r.cautions.length > 0 && (
          <ul className="rv-cautions">{r.cautions.map((c, i) => <li key={i}>{c}</li>)}</ul>
        )}
      </section>

      <section className="card t-result rv-ai">
        <div className="section-label">AI 상담가의 풀이</div>
        {ai.status === 'idle' && (
          <>
            <p className="sub">위 분석을 바탕으로 AI 상담가가 한 편의 상담 글로 풀어 드려요. 카드 의미는 운결 데이터베이스의 해석만 사용해요.</p>
            <button className="btn-primary" onClick={askAi}>AI 풀이 받기</button>
          </>
        )}
        {ai.status === 'loading' && <p className="rv-loading">카드를 읽고 있어요<span>.</span><span>.</span><span>.</span></p>}
        {ai.status === 'done' && <div className="rv-ai-text">{ai.text!.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>}
        {ai.status === 'unavailable' && <p className="sub">AI 상담은 아직 준비 중이에요. 위의 해석은 78장 카드 데이터베이스와 분석 엔진이 만든 풀이예요.</p>}
        {ai.status === 'error' && <><p className="sub">{ai.message}</p><button className="t-again" onClick={askAi}>다시 시도</button></>}
      </section>

      <div className="rv-actions">
        <button className="btn-primary" onClick={onRestart}>새 질문으로 다시 보기</button>
      </div>
      <p className="disclaimer">
        출처 표기: {SOURCES.waite.full} {SOURCES.rws.full} {SOURCES.modern.full}
      </p>
    </div>
  );
}
