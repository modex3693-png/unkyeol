import { CUPS } from './cups';
import { MAJORS } from './majors';
import { PENTACLES } from './pentacles';
import { SWORDS } from './swords';
import type { CardData, Suit } from './types';
import { WANDS } from './wands';

export * from './types';
export * from './shared';

const SUIT_PREFIX: Record<Suit, string> = { wands: 'wan', cups: 'cup', swords: 'swo', pentacles: 'pen' };
const pad = (n: number) => String(n).padStart(2, '0');

/** 78장 전체. 순서: 메이저 0~21, 완드, 컵, 소드, 펜타클 (각 에이스~킹) */
export const DECK: CardData[] = [
  ...MAJORS.map((c) => ({ ...c, id: `maj-${pad(c.rank)}`, arcana: 'major' as const })),
  ...([['wands', WANDS], ['cups', CUPS], ['swords', SWORDS], ['pentacles', PENTACLES]] as const).flatMap(([suit, cards]) =>
    cards.map((c) => ({ ...c, id: `${SUIT_PREFIX[suit]}-${pad(c.rank)}`, arcana: 'minor' as const, suit })),
  ),
];

export const CARD_BY_ID: Record<string, CardData> = Object.fromEntries(DECK.map((c) => [c.id, c]));

/** 빌드 때 받아 둔 원판 이미지 경로 (없으면 화면에서 그림 카드로 대체) */
export function cardImage(card: CardData): string {
  return `tarot/${card.id}.jpg`;
}

/** Wikimedia Commons의 원판 파일 이름 (빌드 스크립트와 출처 표기에 사용) */
export function commonsFileName(card: CardData): string {
  const majors = ['Fool', 'Magician', 'High Priestess', 'Empress', 'Emperor', 'Hierophant', 'Lovers', 'Chariot', 'Strength', 'Hermit', 'Wheel of Fortune', 'Justice', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Star', 'Moon', 'Sun', 'Judgement', 'World'];
  if (card.arcana === 'major') return `RWS Tarot ${pad(card.rank)} ${majors[card.rank]}.jpg`;
  const s = { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pents' }[card.suit!];
  return `${s}${pad(card.rank)}.jpg`;
}
