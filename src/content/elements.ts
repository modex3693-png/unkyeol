import type { Element } from '../engine/constants';

// 오행별 상징과 생활 조언. 색·방향·수(하도 수리)는 전통 오행 배속을 따른다.
export interface ElementText {
  nature: string;
  virtue: string;
  colors: { name: string; hex: string }[];
  direction: string;
  numbers: [number, number];
  season: string;
  /** 부족할 때 채우는 생활 조언 */
  boost: string[];
  /** 많을 때 조절하는 조언 */
  balance: string;
  lackText: string;
  excessText: string;
}

export const ELEMENT_TEXT: Record<Element, ElementText> = {
  wood: {
    nature: '자라나고 뻗어가는 기운',
    virtue: '인(仁) · 성장과 시작',
    colors: [{ name: '초록', hex: '#5E8B6A' }, { name: '청록', hex: '#3F7A78' }],
    direction: '동쪽',
    numbers: [3, 8],
    season: '봄',
    boost: ['아침 산책이나 가벼운 스트레칭으로 하루를 시작해 보세요.', '집이나 책상에 식물을 두면 좋아요.', '새로운 것을 배우는 작은 계획을 세워 보세요.'],
    balance: '시작한 일이 너무 많지 않은지 점검하고, 하나씩 마무리하는 습관을 들이면 좋아요.',
    lackText: '새로운 일을 시작하거나 계획을 밀고 나가는 힘이 상대적으로 약할 수 있어요.',
    excessText: '의욕과 추진력이 넘치는 만큼 고집이 세지거나 여러 일을 벌이기 쉬워요.',
  },
  fire: {
    nature: '밝게 드러나고 퍼지는 기운',
    virtue: '예(禮) · 표현과 열정',
    colors: [{ name: '다홍', hex: '#C2593F' }, { name: '자주', hex: '#8E3B5A' }],
    direction: '남쪽',
    numbers: [2, 7],
    season: '여름',
    boost: ['햇볕을 충분히 쬐고 낮 시간 활동을 늘려 보세요.', '생각을 글이나 말로 표현하는 기회를 만들어 보세요.', '좋아하는 사람들과 웃을 수 있는 자리를 가져 보세요.'],
    balance: '중요한 결정은 하루 묵혀서 내리고, 마음이 급할 때는 잠시 쉬어 가면 좋아요.',
    lackText: '감정을 표현하거나 자신을 드러내는 일이 다소 어색할 수 있어요.',
    excessText: '열정이 크지만 감정의 기복이나 성급함으로 이어지기 쉬워요.',
  },
  earth: {
    nature: '모으고 지키며 중심을 잡는 기운',
    virtue: '신(信) · 안정과 신뢰',
    colors: [{ name: '황토', hex: '#B38B4D' }, { name: '베이지', hex: '#CDB78E' }],
    direction: '중앙',
    numbers: [5, 10],
    season: '환절기',
    boost: ['식사와 잠 시간을 일정하게 지켜 보세요.', '흙을 밟는 산책이나 텃밭 가꾸기도 좋아요.', '작은 약속부터 꾸준히 지키는 루틴을 만들어 보세요.'],
    balance: '익숙한 방식만 고집하지 말고, 가끔은 새로운 길로 가보는 여유를 가지면 좋아요.',
    lackText: '마음의 중심을 잡거나 한 가지를 꾸준히 이어가는 데 에너지가 더 들 수 있어요.',
    excessText: '신중하고 듬직하지만 변화가 더디거나 생각이 한곳에 머물기 쉬워요.',
  },
  metal: {
    nature: '맺고 다듬어 결실을 내는 기운',
    virtue: '의(義) · 결단과 정리',
    colors: [{ name: '흰색', hex: '#E9E4DA' }, { name: '은회색', hex: '#9A9CA1' }],
    direction: '서쪽',
    numbers: [4, 9],
    season: '가을',
    boost: ['주변을 정리정돈하고 필요 없는 물건을 비워 보세요.', '할 일 목록에 마감일을 정해 두면 좋아요.', '깊은 호흡이나 맑은 공기를 마시는 시간을 가져 보세요.'],
    balance: '스스로와 남에게 조금 너그러워지고, 결론을 내리기 전에 한 번 더 들어 보면 좋아요.',
    lackText: '결정을 내리거나 일을 깔끔하게 마무리하는 데 아쉬움이 생길 수 있어요.',
    excessText: '판단이 분명하지만 말이 날카로워지거나 완벽을 지나치게 추구하기 쉬워요.',
  },
  water: {
    nature: '흐르고 스며들며 지혜를 모으는 기운',
    virtue: '지(智) · 사유와 유연함',
    colors: [{ name: '남색', hex: '#2D4570' }, { name: '검정', hex: '#23252B' }],
    direction: '북쪽',
    numbers: [1, 6],
    season: '겨울',
    boost: ['물을 자주 마시고 충분히 쉬어 주세요.', '책을 읽거나 생각을 정리하는 조용한 시간을 가져 보세요.', '물가 산책이나 반신욕도 좋아요.'],
    balance: '생각을 행동으로 옮기는 마감을 정하고, 몸을 움직이는 시간을 늘리면 좋아요.',
    lackText: '한발 물러서서 생각하고 쉬어 가는 여유가 부족해질 수 있어요.',
    excessText: '생각이 깊고 유연하지만 걱정이 많아지거나 결정을 미루기 쉬워요.',
  },
};
