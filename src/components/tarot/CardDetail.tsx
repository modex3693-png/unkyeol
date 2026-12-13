import { useEffect } from 'react';
import { MAJOR_INFO, NUMBER_INFO, REV_TYPE_INFO, SOURCES, SUIT_INFO, type CardData } from '../../content/tarot';
import { TOPIC_LABEL } from '../../engine/tarotReading';
import { CardFace } from '../TarotCard';

const TOPIC_ORDER = ['love', 'partner', 'reunion', 'marriage', 'work', 'jobChange', 'business', 'money', 'relations', 'study', 'decision'] as const;

function Src({ k }: { k: keyof typeof SOURCES }) {
  return <span className={`src-tag src-${k}`} title={SOURCES[k].full}>{SOURCES[k].label}</span>;
}

/** 카드 한 장의 데이터베이스 전체를 보여 주는 시트 */
export default function CardDetail({ card, onClose }: { card: CardData; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const suit = card.suit ? SUIT_INFO[card.suit] : null;
  return (
    <div className="cd-backdrop" onClick={onClose} role="presentation">
      <div className="cd-sheet" role="dialog" aria-modal="true" aria-label={`${card.ko} 카드 정보`} onClick={(e) => e.stopPropagation()}>
        <button className="cd-close" onClick={onClose} aria-label="닫기">✕</button>
        <div className="cd-head">
          <div className="cd-img"><CardFace card={card} /></div>
          <div>
            <div className="section-label">{card.arcana === 'major' ? `메이저 아르카나 ${card.rank}` : `${suit!.ko} · ${NUMBER_INFO[card.rank].ko}`}</div>
            <h2>{card.ko}</h2>
            <p className="cd-en">{card.en}</p>
            <p className="cd-core">{card.core}</p>
            <div className="t-keys">{card.keywords.up.map((k) => <span key={k}>{k}</span>)}</div>
            <div className="t-keys rev">{card.keywords.rev.map((k) => <span key={k}>{k}</span>)}</div>
          </div>
        </div>

        <section className="cd-sec">
          <h3>웨이트 원전 <Src k="waite" /></h3>
          <dl>
            <dt>그림 설명</dt><dd>{card.waite.picture}</dd>
            <dt>정방향</dt><dd>{card.waite.up}</dd>
            <dt>역방향</dt><dd>{card.waite.rev}</dd>
            {card.waite.note && <><dt>참고</dt><dd>{card.waite.note}</dd></>}
          </dl>
        </section>

        <section className="cd-sec">
          <h3>상징 <Src k="modern" /></h3>
          <dl>
            <dt>인물과 행동</dt><dd>{card.scene}</dd>
            <dt>색상과 배경</dt><dd>{card.palette}</dd>
            <dt>숫자</dt><dd>{card.arcana === 'major' ? MAJOR_INFO[card.rank].number : NUMBER_INFO[card.rank].meaning}</dd>
            <dt>원소</dt><dd>{card.arcana === 'major' ? <>{MAJOR_INFO[card.rank].attribution} <Src k="gd" /></> : `${suit!.element} · ${suit!.domain}. ${suit!.nature}`}</dd>
          </dl>
        </section>

        <section className="cd-sec">
          <h3>기본 해석 <Src k="modern" /></h3>
          <dl>
            <dt>정방향</dt><dd>{card.up}</dd>
            <dt>역방향</dt><dd>{card.rev}<br /><small>주로 나타나는 역방향 상태: {card.revTypes.map((r) => REV_TYPE_INFO[r].ko).join(', ')}</small></dd>
            <dt>긍정적 측면</dt><dd>{card.positive}</dd>
            <dt>부정적 측면</dt><dd>{card.negative}</dd>
            <dt>심리</dt><dd>{card.psych}</dd>
          </dl>
        </section>

        <section className="cd-sec">
          <h3>위치별 의미 <Src k="modern" /></h3>
          <dl>
            <dt>현재</dt><dd>{card.at.present}</dd>
            <dt>장애물</dt><dd>{card.at.obstacle}</dd>
            <dt>조언</dt><dd>{card.at.advice}</dd>
            <dt>결과</dt><dd>{card.at.outcome}</dd>
          </dl>
        </section>

        <section className="cd-sec">
          <h3>주제별 해석 <Src k="modern" /></h3>
          <dl>
            {TOPIC_ORDER.map((k) => (
              <div key={k} className="cd-row"><dt>{TOPIC_LABEL[k]}</dt><dd>{card.topics[k]}</dd></div>
            ))}
          </dl>
        </section>

        <section className="cd-sec">
          <h3>주의와 실천</h3>
          <dl>
            <dt>주의사항</dt><dd>{card.caution}</dd>
            <dt>행동 조언</dt><dd>{card.action}</dd>
          </dl>
        </section>

        <p className="cd-src">
          출처: {SOURCES.waite.full} {SOURCES.rws.full} {card.arcana === 'major' && SOURCES.gd.full} {SOURCES.modern.full}
        </p>
      </div>
    </div>
  );
}
