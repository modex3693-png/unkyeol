import { useEffect, useMemo, useRef, useState } from 'react';
import { DECK, type CardData } from '../../content/tarot';
import { cryptoRng, shuffleDeck, type Drawn } from '../../engine/tarot';
import { analyzeQuestion, buildReading, SPREADS, TOPIC_LABEL, type SpreadId, type TopicKey } from '../../engine/tarotReading';
import FlipCard, { CardBack } from '../TarotCard';
import ReadingView from './ReadingView';
import { buildScript } from '../../engine/tarotReader';
import { AnswerBubble, CardBubble, IntroBubble } from './ReaderTalk';

const TOPICS: TopicKey[] = ['general', 'love', 'partner', 'reunion', 'marriage', 'work', 'jobChange', 'business', 'money', 'relations', 'study', 'decision'];
const SPREAD_ORDER: SpreadId[] = ['one', 'three', 'sao', 'choice', 'relation', 'celtic'];
const EXAMPLES = ['그 사람과의 관계는 어떻게 흘러갈까요?', '지금 회사에서 이직해도 괜찮을까요?', '올해 시험에 합격하려면 무엇이 필요할까요?', 'A와 B 중 어떤 선택이 나에게 맞을까요?'];
const ROW = 26;

type Step = 'ask' | 'pick' | 'result';

export default function Consult({ onOpenCard }: { onOpenCard: (c: CardData) => void }) {
  const [step, setStep] = useState<Step>('ask');
  const [question, setQuestion] = useState('');
  const analysis = useMemo(() => analyzeQuestion(question), [question]);
  const [topic, setTopic] = useState<TopicKey | null>(null);
  const [spreadId, setSpreadId] = useState<SpreadId | null>(null);
  const [deck, setDeck] = useState<Drawn[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [shown, setShown] = useState(0);
  const [crisis, setCrisis] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const effTopic = topic ?? analysis.topic;
  const effSpread = spreadId ?? analysis.suggestedSpread;
  const spread = SPREADS[effSpread];
  const need = spread.positions.length;

  const [showDetail, setShowDetail] = useState(false);
  const allPicked = picked.length === need && step !== 'ask';
  const start = () => {
    if (analysis.crisis) { setCrisis(true); return; }
    setDeck(shuffleDeck(DECK.length, cryptoRng));
    setPicked([]);
    setShown(0);
    setShowDetail(false);
    setStep('pick');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const restart = () => {
    setStep('ask');
    setPicked([]);
    setShown(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const pick = (i: number) => {
    if (picked.length >= need || picked.includes(i)) return;
    setPicked((p) => [...p, i]);
  };

  const reading = useMemo(() => {
    if (!allPicked) return null;
    const drawn = picked.map((i) => ({ id: DECK[deck[i].id].id, reversed: deck[i].reversed }));
    return buildReading(analysis, effTopic, spread, drawn);
  }, [allPicked, picked, deck, analysis, effTopic, spread]);
  const script = useMemo(() => (reading ? buildScript(reading) : null), [reading]);

  // 실제 상담처럼: 카드가 뒤집히는 모습을 먼저 보여 준 뒤, 상담가의 풀이로 내려간다.
  const flipNext = () => {
    document.querySelector(`.t-layout .slot-${shown}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setShown((s) => Math.min(need, s + 1));
  };
  const flipAll = () => setShown(need);
  const hearAnswer = () => setStep('result');
  useEffect(() => {
    if (step === 'result') setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }, [step]);

  if (crisis) {
    return (
      <section className="card lift t-stage crisis">
        <div className="section-label">잠시 이야기를 나눠요</div>
        <h2>지금 많이 힘드신 것 같아요</h2>
        <p className="sub">이런 마음은 카드보다 사람의 목소리가 필요해요. 혼자 견디지 않아도 괜찮아요. 아래 번호로 언제든 이야기할 수 있어요.</p>
        <ul className="crisis-list">
          <li><a href="tel:109"><b>109</b> 자살예방 상담전화 (24시간)</a></li>
          <li><a href="tel:15770199"><b>1577-0199</b> 정신건강 위기상담</a></li>
          <li><a href="tel:1388"><b>1388</b> 청소년 상담</a></li>
          <li><a href="tel:119"><b>119</b> 긴급한 위험이 있을 때</a></li>
        </ul>
        <button className="t-again" onClick={() => { setCrisis(false); setQuestion(''); }}>돌아가기</button>
      </section>
    );
  }

  if (step === 'ask') {
    return (
      <section className="card lift t-stage t-ask">
        <div className="section-label">타로 상담</div>
        <h2>무엇이 궁금하세요?</h2>
        <p className="sub">고민을 편하게 적어 주세요. 질문을 읽고 주제와 어울리는 배열을 골라 드려요. 비워 두면 지금의 흐름을 봐요.</p>
        <textarea
          className="t-question"
          value={question}
          maxLength={300}
          rows={3}
          placeholder={EXAMPLES[new Date().getDate() % EXAMPLES.length]}
          onChange={(e) => { setQuestion(e.target.value); setTopic(null); setSpreadId(null); }}
        />
        <div className="t-field-label">주제 {topic === null && question && analysis.topic !== 'general' && <em>질문에서 찾았어요</em>}</div>
        {topic === null && question.trim().length > 3 && analysis.topic === 'general' && (
          <p className="t-topic-hint">질문에서 주제를 찾지 못했어요. 가까운 주제를 고르면 풀이가 고민에 더 잘 맞춰져요.</p>
        )}
        <div className="rel-chips t-topics">
          {TOPICS.map((t) => (
            <button key={t} type="button" aria-pressed={effTopic === t} onClick={() => setTopic(t)}>{TOPIC_LABEL[t]}</button>
          ))}
        </div>
        <div className="t-field-label">배열</div>
        <div className="t-spreads">
          {SPREAD_ORDER.map((id) => (
            <button key={id} type="button" className="t-spread" aria-pressed={effSpread === id} onClick={() => setSpreadId(id)}>
              <strong>{SPREADS[id].name}</strong>
              <span>{SPREADS[id].desc} · {SPREADS[id].positions.length}장</span>
              {id === analysis.suggestedSpread && <em>추천</em>}
            </button>
          ))}
        </div>
        {analysis.notices.length > 0 && <ul className="rv-cautions">{analysis.notices.map((n) => <li key={n}>{n}</li>)}</ul>}
        <button className="btn-primary" onClick={start}>카드 섞기</button>
      </section>
    );
  }

  const rows = [0, 1, 2].map((r) => deck.slice(r * ROW, r * ROW + ROW).map((_, k) => r * ROW + k));
  return (
    <>
      <section className="card lift t-stage">
        <div className="section-label">{spread.name}</div>
        <h2>{picked.length < need ? `마음이 끌리는 카드를 ${need}장 골라 주세요` : shown < need ? '카드를 한 장씩 뒤집어 보세요' : '카드가 모두 펼쳐졌어요'}</h2>
        <p className="sub">{question ? `질문: ${question}` : '질문을 마음속에 떠올리며 골라 보세요.'}</p>
        {step === 'pick' && picked.length < need && (
          <div className="t-table" aria-label="78장 카드 덱">
            {rows.map((row, ri) => (
              <div key={ri} className="t-fan t-fan-row">
                {row.map((i, k) => {
                  const mid = (row.length - 1) / 2;
                  const isPicked = picked.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`t-fan-card ${isPicked ? 'is-picked' : ''}`}
                      style={{ left: `calc(${(k / (row.length - 1)).toFixed(4)} * (100% - var(--cw)))`, transform: `translateY(${Math.abs(k - mid) ** 2 * 0.06}px) rotate(${(k - mid) * 1.6}deg)`, animationDelay: `${(k % 9) * 25 + ri * 60}ms` }}
                      onClick={() => pick(i)}
                      disabled={isPicked}
                      aria-label={`${ri + 1}번째 줄 ${k + 1}번째 카드`}
                    >
                      <CardBack />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        <div className={`t-layout layout-${spread.id}`}>
          {spread.positions.map((pos, k) => {
            const idx = picked[k];
            const d = idx === undefined ? null : deck[idx];
            return (
              <div key={k} className={`t-slot slot-${k} ${allPicked && k === shown ? "is-next" : ""}`}>
                {d ? <FlipCard card={DECK[d.id]} reversed={d.reversed} flipped={k < shown} onClick={allPicked && k === shown ? flipNext : undefined} label={`${k + 1}번째 카드 뒤집기`} /> : <div className="t-slot-empty">{k + 1}</div>}
                <span>{pos.label}</span>
              </div>
            );
          })}
        </div>
        <p className="t-hint">{picked.length < need ? `${need - picked.length}장 더 골라 주세요` : shown < need ? '반짝이는 카드를 누르거나 아래 버튼으로 뒤집어요' : ''}</p>
        {!allPicked && <button className="t-again" onClick={restart}>질문 바꾸기</button>}
      </section>

      {script && reading && (
        <section className="card lift t-stage rd-panel" aria-live="polite">
          <div className="section-label">상담</div>
          <div className="rd-thread">
            <IntroBubble text={script.intro} />
            {script.cards.slice(0, shown).map((talk, k) => (
              <CardBubble key={k} talk={talk} reading={reading.cards[k]} index={k} focus={k === shown - 1 && step !== 'result'} onOpenCard={onOpenCard} />
            ))}
            <div ref={resultRef} />
            {step === 'result' && <AnswerBubble answer={script.answer} question={reading.question.text} />}
          </div>
          <div className="rd-controls">
            {shown < need && (
              <>
                <button className="btn-primary" onClick={flipNext}>
                  {shown === 0 ? '첫 번째 카드 뒤집기' : `다음 카드 뒤집기 (${shown + 1}/${need})`}
                </button>
                {need > 2 && <button className="t-again" onClick={flipAll}>남은 카드 한 번에 보기</button>}
              </>
            )}
            {shown === need && step !== 'result' && <button className="btn-primary" onClick={hearAnswer}>해답 듣기</button>}
            {step === 'result' && (
              <>
                <button className="t-again" onClick={() => setShowDetail((v) => !v)} aria-expanded={showDetail}>
                  {showDetail ? '자세한 분석 접기' : '카드별 자세한 분석·조합 보기'}
                </button>
                <button className="btn-primary" onClick={restart}>새 질문으로 다시 보기</button>
              </>
            )}
          </div>
        </section>
      )}
      {step === 'result' && showDetail && reading && <ReadingView reading={reading} onOpenCard={onOpenCard} onRestart={restart} />}
    </>
  );
}
