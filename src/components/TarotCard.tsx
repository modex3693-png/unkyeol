import { useState, type ReactNode } from 'react';
import { cardImage, NUMBER_INFO, type CardData } from '../content/tarot';

type Emblem =
  | 'spark' | 'infinity' | 'moon' | 'wheat' | 'crown' | 'key' | 'hearts' | 'chariot' | 'lion' | 'lantern'
  | 'wheel' | 'scales' | 'hanged' | 'scythe' | 'cups' | 'horns' | 'tower' | 'star' | 'moonface' | 'sun' | 'trumpet' | 'wreath'
  | 'suit-wands' | 'suit-cups' | 'suit-swords' | 'suit-pentacles';

const MAJOR_EMBLEM: Emblem[] = ['spark', 'infinity', 'moon', 'wheat', 'crown', 'key', 'hearts', 'chariot', 'lion', 'lantern', 'wheel', 'scales', 'hanged', 'scythe', 'cups', 'horns', 'tower', 'star', 'moonface', 'sun', 'trumpet', 'wreath'];
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

// 카드 가운데 상징. viewBox 0 0 100 100, 금색 선 위주.
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function star(cx: number, cy: number, r: number, n = 5, inner = 0.45) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r * inner : r;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const EMBLEMS: Record<Emblem, ReactNode> = {
  spark: (
    <g {...S}>
      <polygon points={star(50, 44, 22, 4, 0.28)} />
      <path d="M20 80 Q50 64 80 80" />
      <circle cx="74" cy="22" r="2.5" fill="currentColor" />
    </g>
  ),
  infinity: (
    <g {...S}>
      <path d="M50 40 C40 26 18 26 18 40 C18 54 40 54 50 40 C60 26 82 26 82 40 C82 54 60 54 50 40 Z" />
      <path d="M50 56 V84 M38 84 H62" />
    </g>
  ),
  moon: (
    <g {...S}>
      <path d="M58 22 A28 28 0 1 0 58 78 A22 22 0 1 1 58 22 Z" />
      <path d="M30 86 V16 M70 86 V16" strokeWidth="1.4" opacity="0.7" />
    </g>
  ),
  wheat: (
    <g {...S}>
      <path d="M50 86 V30" />
      {[34, 46, 58, 70].map((y) => (
        <g key={y}>
          <path d={`M50 ${y} Q40 ${y - 4} 38 ${y - 12} Q48 ${y - 8} 50 ${y}`} />
          <path d={`M50 ${y} Q60 ${y - 4} 62 ${y - 12} Q52 ${y - 8} 50 ${y}`} />
        </g>
      ))}
      <polygon points={star(50, 18, 7)} />
    </g>
  ),
  crown: (
    <g {...S}>
      <path d="M22 68 L26 34 L40 52 L50 28 L60 52 L74 34 L78 68 Z" />
      <path d="M22 78 H78" />
      <circle cx="50" cy="22" r="3" fill="currentColor" />
    </g>
  ),
  key: (
    <g {...S}>
      <circle cx="50" cy="28" r="12" />
      <path d="M50 40 V84 M50 66 H62 M50 76 H58" />
      <path d="M26 20 V84 M74 20 V84" strokeWidth="1.4" opacity="0.6" />
    </g>
  ),
  hearts: (
    <g {...S}>
      <path d="M38 70 C18 56 18 36 30 34 C36 33 38 38 38 40 C38 38 40 33 46 34 C58 36 58 56 38 70 Z" />
      <path d="M62 70 C42 56 42 36 54 34 C60 33 62 38 62 40 C62 38 64 33 70 34 C82 36 82 56 62 70 Z" />
      <polygon points={star(50, 18, 6)} />
    </g>
  ),
  chariot: (
    <g {...S}>
      <path d="M26 30 H74 L68 62 H32 Z" />
      <circle cx="34" cy="72" r="10" />
      <circle cx="66" cy="72" r="10" />
      <polygon points={star(50, 44, 8)} />
    </g>
  ),
  lion: (
    <g {...S}>
      <circle cx="50" cy="48" r="14" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 12;
        return <path key={i} d={`M${50 + 18 * Math.cos(a)} ${48 + 18 * Math.sin(a)} L${50 + 28 * Math.cos(a)} ${48 + 28 * Math.sin(a)}`} />;
      })}
      <path d="M30 18 C40 10 60 26 70 18" />
    </g>
  ),
  lantern: (
    <g {...S}>
      <path d="M50 14 V24" />
      <path d="M38 24 H62 L66 60 H34 Z" />
      <polygon points={star(50, 42, 8, 6, 0.5)} />
      <path d="M40 60 L44 70 H56 L60 60 M50 70 V86" />
    </g>
  ),
  wheel: (
    <g {...S}>
      <circle cx="50" cy="50" r="30" />
      <circle cx="50" cy="50" r="8" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 8;
        return <path key={i} d={`M${50 + 8 * Math.cos(a)} ${50 + 8 * Math.sin(a)} L${50 + 30 * Math.cos(a)} ${50 + 30 * Math.sin(a)}`} />;
      })}
    </g>
  ),
  scales: (
    <g {...S}>
      <path d="M50 16 V84 M36 84 H64 M22 30 H78" />
      <path d="M22 30 L12 54 H32 Z M78 30 L68 54 H88 Z" />
      <circle cx="50" cy="16" r="3" fill="currentColor" />
    </g>
  ),
  hanged: (
    <g {...S}>
      <path d="M22 16 H78 M50 16 V30" />
      <circle cx="50" cy="66" r="9" />
      <path d="M50 30 V57 M40 40 L50 48 L60 40" />
      <circle cx="50" cy="66" r="16" strokeWidth="1.2" opacity="0.6" />
    </g>
  ),
  scythe: (
    <g {...S}>
      <path d="M30 86 L64 18" />
      <path d="M64 18 C44 14 26 26 22 40 C36 30 50 28 60 30" />
      <circle cx="72" cy="70" r="10" />
      <path d="M72 60 V80 M62 70 H82" strokeWidth="1.4" opacity="0.7" />
    </g>
  ),
  cups: (
    <g {...S}>
      <path d="M18 30 H38 L35 48 C34 54 22 54 21 48 Z M28 54 V70 M22 70 H34" />
      <path d="M62 30 H82 L79 48 C78 54 66 54 65 48 Z M72 54 V70 M66 70 H78" />
      <path d="M36 36 C46 44 54 44 64 36" strokeDasharray="3 4" />
      <polygon points={star(50, 18, 6)} />
    </g>
  ),
  horns: (
    <g {...S}>
      <path d="M30 22 C30 40 40 48 50 48 C60 48 70 40 70 22" />
      <polygon points={star(50, 60, 14, 5, 0.4)} transform="rotate(180 50 60)" />
      <path d="M36 84 C44 76 56 76 64 84" />
    </g>
  ),
  tower: (
    <g {...S}>
      <path d="M38 86 V34 H62 V86 Z M34 34 L40 24 H60 L66 34" />
      <path d="M60 10 L48 28 H56 L44 46" />
      <path d="M46 52 H54 M46 66 H54" />
    </g>
  ),
  star: (
    <g {...S}>
      <polygon points={star(50, 36, 18, 8, 0.4)} />
      {[[24, 66], [50, 72], [76, 66], [36, 84], [64, 84]].map(([x, y]) => (
        <polygon key={`${x}${y}`} points={star(x, y, 4.5)} fill="currentColor" stroke="none" />
      ))}
    </g>
  ),
  moonface: (
    <g {...S}>
      <circle cx="50" cy="36" r="18" />
      <path d="M44 22 A16 16 0 0 0 44 50" />
      <path d="M26 86 V64 H34 V86 M66 86 V64 H74 V86" />
      <path d="M40 82 C46 76 54 88 60 82" />
    </g>
  ),
  sun: (
    <g {...S}>
      <circle cx="50" cy="48" r="16" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 16;
        const r2 = i % 2 ? 26 : 32;
        return <path key={i} d={`M${50 + 21 * Math.cos(a)} ${48 + 21 * Math.sin(a)} L${50 + r2 * Math.cos(a)} ${48 + r2 * Math.sin(a)}`} />;
      })}
    </g>
  ),
  trumpet: (
    <g {...S}>
      <path d="M22 62 L62 34 L70 46 L30 70 Z" />
      <path d="M62 34 L76 22 M70 46 L84 40" />
      <path d="M20 84 C30 76 40 76 50 84 C60 76 70 76 80 84" />
    </g>
  ),
  'suit-wands': (
    <g {...S}>
      <path d="M38 86 L62 16" strokeWidth="4" />
      <path d="M44 66 q-10 -2 -12 -10 M52 44 q10 0 13 -8 M57 30 q-8 -4 -8 -11" />
    </g>
  ),
  'suit-cups': (
    <g {...S}>
      <path d="M30 22 H70 L66 46 C64 58 36 58 34 46 Z M50 58 V76 M36 80 H64" />
      <path d="M36 30 H64" opacity="0.6" />
    </g>
  ),
  'suit-swords': (
    <g {...S}>
      <path d="M50 12 L56 24 V70 H44 V24 Z M32 70 H68 M50 70 V88" />
      <circle cx="50" cy="16" r="10" opacity="0.5" />
    </g>
  ),
  'suit-pentacles': (
    <g {...S}>
      <circle cx="50" cy="50" r="32" />
      <polygon points={star(50, 52, 24)} />
    </g>
  ),
  wreath: (
    <g {...S}>
      <ellipse cx="50" cy="50" rx="22" ry="32" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 10;
        return <ellipse key={i} cx={50 + 22 * Math.cos(a)} cy={50 + 32 * Math.sin(a)} rx="4" ry="2" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + 22 * Math.cos(a)} ${50 + 32 * Math.sin(a)})`} />;
      })}
      <polygon points={star(50, 50, 7)} />
    </g>
  ),
};

function rankLabel(card: CardData) {
  if (card.arcana === 'major') return ROMAN[card.rank];
  if (card.rank === 1) return 'ACE';
  return card.rank <= 10 ? String(card.rank) : NUMBER_INFO[card.rank].ko;
}

/** 이미지가 없을 때 쓰는 그림 카드 앞면 */
export function CardFallback({ card }: { card: CardData }) {
  const emblem: Emblem = card.arcana === 'major' ? MAJOR_EMBLEM[card.rank] : (`suit-${card.suit}` as Emblem);
  return (
    <div className="tcard-inner">
      <span className="tcard-roman">{rankLabel(card)}</span>
      <svg className="tcard-emblem" viewBox="0 0 100 100" aria-hidden="true">{EMBLEMS[emblem]}</svg>
      <span className="tcard-name">{card.ko}</span>
      <span className="tcard-en">{card.en}</span>
    </div>
  );
}

/** 카드 앞면: 1909년 원판 이미지, 받지 못했으면 그림 카드 */
export function CardFace({ card, reversed }: { card: CardData; reversed?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`tcard-face ${reversed ? 'is-rev' : ''} ${failed ? '' : 'has-img'}`}>
      {failed ? (
        <CardFallback card={card} />
      ) : (
        <img className="tcard-img" src={cardImage(card)} alt={`${card.ko} (${card.en})`} loading="lazy" onError={() => setFailed(true)} draggable={false} />
      )}
    </div>
  );
}

export function CardBack() {
  return (
    <div className="tcard-back">
      <svg viewBox="0 0 100 160" aria-hidden="true" preserveAspectRatio="none">
        <rect x="6" y="6" width="88" height="148" rx="6" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="11" y="11" width="78" height="138" rx="4" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
        <circle cx="50" cy="80" r="24" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="50" cy="80" r="16" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1.5 2" />
        <path d="M58 68 A13 13 0 1 0 58 92 A10 10 0 1 1 58 68 Z" fill="currentColor" opacity="0.9" />
        <polygon points={star(50, 30, 5)} fill="currentColor" />
        <polygon points={star(50, 130, 5)} fill="currentColor" />
        {[[22, 24], [78, 24], [22, 136], [78, 136]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="currentColor" />
        ))}
      </svg>
    </div>
  );
}

/** 뒤집히는 카드. flipped가 true면 앞면이 보인다. */
export default function FlipCard({ card, reversed, flipped, onClick, label }: {
  card: CardData;
  reversed: boolean;
  flipped: boolean;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`tcard ${flipped ? 'is-flipped' : ''}`}
      onClick={onClick}
      disabled={!onClick}
      aria-label={flipped ? `${card.ko}${reversed ? ' 역방향' : ''}` : label ?? '카드 뒤집기'}
    >
      <div className="tcard-rot">
        <CardBack />
        <CardFace card={card} reversed={reversed} />
      </div>
    </button>
  );
}
