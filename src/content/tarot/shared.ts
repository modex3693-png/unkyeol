import type { RevType, Suit, Tag } from './types';

export const SOURCES = {
  waite: {
    label: '웨이트 원전',
    full: 'A. E. Waite, The Pictorial Key to the Tarot (London: Rider, 1911). 공개 저작물. 그림 설명과 점술적 의미를 운결이 우리말로 요약·번역함.',
  },
  rws: {
    label: '카드 그림',
    full: 'Rider-Waite-Smith 타로 (그림 Pamela Colman Smith, 1909). 공개 저작물 원판 스캔, Wikimedia Commons.',
  },
  gd: {
    label: '황금여명회 대응',
    full: '원소·점성 대응은 황금여명회(Hermetic Order of the Golden Dawn) 계열 전통에서 널리 쓰이는 체계로, 웨이트 원전의 본문 내용은 아님.',
  },
  modern: {
    label: '현대 상담 해석',
    full: '주제별·위치별 해석, 심리적 의미, 행동 조언은 원전 상징을 바탕으로 운결이 현대 상담 맥락에 맞게 새로 정리한 해석이며 원전의 문장이 아님.',
  },
} as const;

export const SUIT_INFO: Record<Suit, { ko: string; en: string; element: string; elementKey: 'fire' | 'water' | 'air' | 'earth'; domain: string; nature: string; shadow: string; season: string }> = {
  wands: { ko: '완드', en: 'Wands', element: '불', elementKey: 'fire', domain: '행동·열정·도전·성장', nature: '의지와 추진력, 창조적 불꽃, 일을 시작하게 만드는 힘', shadow: '성급함, 소진, 산만함, 충돌', season: '봄' },
  cups: { ko: '컵', en: 'Cups', element: '물', elementKey: 'water', domain: '감정·사랑·관계·내면', nature: '감정과 공감, 직관, 마음을 나누는 힘', shadow: '감정 과잉, 의존, 회피, 환상', season: '여름' },
  swords: { ko: '소드', en: 'Swords', element: '공기', elementKey: 'air', domain: '사고·판단·갈등·의사소통', nature: '이성과 분별, 진실을 가르는 힘, 말과 결정', shadow: '불안, 날선 말, 과도한 생각, 상처', season: '가을' },
  pentacles: { ko: '펜타클', en: 'Pentacles', element: '흙', elementKey: 'earth', domain: '재물·직업·현실·안정', nature: '현실 감각과 꾸준함, 몸과 돈과 일의 기반', shadow: '집착, 정체, 물질 편중, 지나친 신중함', season: '겨울' },
};

/** 마이너 숫자의 상징 (현대 타로의 일반적 수비 해석) */
export const NUMBER_INFO: Record<number, { ko: string; meaning: string; stage: 'begin' | 'middle' | 'complete' }> = {
  1: { ko: '에이스', meaning: '씨앗과 시작. 그 슈트의 에너지가 가장 순수하게 처음 주어지는 순간', stage: 'begin' },
  2: { ko: '2', meaning: '이원성과 균형, 선택과 만남. 둘 사이의 관계가 생겨남', stage: 'begin' },
  3: { ko: '3', meaning: '성장과 표현, 첫 결실. 둘이 만나 무언가가 태어남', stage: 'begin' },
  4: { ko: '4', meaning: '안정과 구조, 기반 다지기. 머무르거나 굳어짐', stage: 'middle' },
  5: { ko: '5', meaning: '흔들림과 시험, 갈등. 안정이 깨지며 변화가 요구됨', stage: 'middle' },
  6: { ko: '6', meaning: '회복과 조화, 주고받음. 시험을 지나 균형을 되찾음', stage: 'middle' },
  7: { ko: '7', meaning: '평가와 도전, 내면의 시험. 지금까지를 돌아보고 버팀', stage: 'complete' },
  8: { ko: '8', meaning: '움직임과 숙련, 힘의 재배치. 집중된 노력', stage: 'complete' },
  9: { ko: '9', meaning: '거의 다다름, 그 슈트 에너지의 정점이나 극단', stage: 'complete' },
  10: { ko: '10', meaning: '완성과 끝, 다음 순환으로 넘어가기 직전', stage: 'complete' },
  11: { ko: '페이지', meaning: '배우는 사람, 소식과 호기심. 그 슈트의 에너지를 처음 익히는 단계', stage: 'begin' },
  12: { ko: '나이트', meaning: '행동하는 사람, 추구와 이동. 그 슈트의 에너지를 밀어붙이는 단계', stage: 'middle' },
  13: { ko: '퀸', meaning: '품는 사람, 내면의 숙달. 그 슈트의 에너지를 안에서 다스림', stage: 'complete' },
  14: { ko: '킹', meaning: '다스리는 사람, 외적인 숙달. 그 슈트의 에너지로 책임지고 이끔', stage: 'complete' },
};

/** 메이저 아르카나 번호의 상징과 황금여명회 계열 원소·점성 대응 */
export const MAJOR_INFO: Record<number, { number: string; attribution: string; elementKey: 'fire' | 'water' | 'air' | 'earth' }> = {
  0: { number: '0은 아직 아무것도 정해지지 않은 무한한 가능성, 여정의 출발점', attribution: '공기 원소', elementKey: 'air' },
  1: { number: '1은 의지와 시작, 하나로 모인 집중', attribution: '수성', elementKey: 'air' },
  2: { number: '2는 수용과 이원성, 드러나지 않은 지혜', attribution: '달', elementKey: 'water' },
  3: { number: '3은 창조와 결실, 둘이 만나 생겨나는 생명', attribution: '금성', elementKey: 'earth' },
  4: { number: '4는 구조와 질서, 안정된 토대', attribution: '양자리', elementKey: 'fire' },
  5: { number: '5는 가르침과 전통, 사람과 하늘을 잇는 다리', attribution: '황소자리', elementKey: 'earth' },
  6: { number: '6은 조화와 선택, 마음의 결합', attribution: '쌍둥이자리', elementKey: 'air' },
  7: { number: '7은 의지로 얻는 승리, 통제와 전진', attribution: '게자리', elementKey: 'water' },
  8: { number: '8은 내면의 힘과 균형, 부드러움으로 다스림', attribution: '사자자리', elementKey: 'fire' },
  9: { number: '9는 완성 직전의 성찰, 홀로 찾는 지혜', attribution: '처녀자리', elementKey: 'earth' },
  10: { number: '10은 한 순환의 완성과 새 순환의 시작, 돌고 도는 흐름', attribution: '목성', elementKey: 'fire' },
  11: { number: '11은 균형과 책임, 원인과 결과', attribution: '천칭자리', elementKey: 'air' },
  12: { number: '12는 멈춤과 시선의 전환, 내려놓음', attribution: '물 원소', elementKey: 'water' },
  13: { number: '13은 끝과 변형, 낡은 것을 보내는 문', attribution: '전갈자리', elementKey: 'water' },
  14: { number: '14는 조화로운 섞임, 절제와 치유', attribution: '궁수자리', elementKey: 'fire' },
  15: { number: '15는 물질과 욕망의 속박, 그림자와의 대면', attribution: '염소자리', elementKey: 'earth' },
  16: { number: '16은 갑작스러운 무너짐과 깨달음', attribution: '화성', elementKey: 'fire' },
  17: { number: '17은 희망과 회복, 다시 비추는 빛', attribution: '물병자리', elementKey: 'air' },
  18: { number: '18은 무의식과 불안, 불분명한 길', attribution: '물고기자리', elementKey: 'water' },
  19: { number: '19는 밝음과 생명력, 드러나는 기쁨', attribution: '태양', elementKey: 'fire' },
  20: { number: '20은 부름과 각성, 다시 태어남', attribution: '불 원소', elementKey: 'fire' },
  21: { number: '21은 완성과 통합, 한 여정의 끝과 더 큰 시작', attribution: '토성', elementKey: 'earth' },
};

export const REV_TYPE_INFO: Record<RevType, { ko: string; desc: string; lead: string }> = {
  blocked: { ko: '에너지의 정체', desc: '카드의 힘이 사라진 것이 아니라 흐르지 못하고 막혀 있는 상태예요.', lead: '이 기운이 지금은 막혀서 제대로 흐르지 못하고 있어요.' },
  excess: { ko: '지나친 에너지', desc: '카드의 장점이 너무 강해져 오히려 균형을 잃은 상태예요.', lead: '이 기운이 지나치게 강해져 균형을 잃기 쉬워요.' },
  lacking: { ko: '부족한 에너지', desc: '카드가 말하는 힘이 아직 충분히 채워지지 않은 상태예요.', lead: '이 기운이 아직 충분히 채워지지 않았어요.' },
  internal: { ko: '내면화된 감정', desc: '겉으로 드러나지 않고 마음속에서 진행되는 과정이에요.', lead: '이 기운이 밖으로 드러나지 않고 마음속에서 움직이고 있어요.' },
  delay: { ko: '상황의 지연', desc: '방향은 맞지만 시기가 늦춰지거나 준비가 더 필요한 상태예요.', lead: '흐름의 방향은 같지만 시기가 늦어지고 있어요.' },
  unresolved: { ko: '해결되지 않은 문제', desc: '지난 일이 정리되지 않아 지금까지 영향을 주는 상태예요.', lead: '정리되지 않은 지난 문제가 아직 영향을 주고 있어요.' },
  resist: { ko: '변화에 대한 저항', desc: '필요한 변화를 받아들이지 못하고 붙잡고 있는 상태예요.', lead: '필요한 변화를 붙잡고 미루는 마음이 보여요.' },
  release: { ko: '벗어나는 과정', desc: '어려운 상황이 서서히 풀리며 빠져나오고 있는 상태예요.', lead: '힘든 흐름에서 서서히 벗어나는 중이에요.' },
};

export const TAG_KO: Record<Tag, string> = {
  start: '시작', end: '끝맺음', change: '변화', stable: '안정', conflict: '갈등', harmony: '조화', love: '사랑', loss: '상실',
  success: '성취', struggle: '분투', wait: '기다림', decision: '결정', illusion: '혼란', clarity: '명료함', freedom: '자유', bondage: '속박',
  growth: '성장', rest: '휴식', news: '소식', travel: '이동', money: '재물', work: '일', study: '배움', power: '힘', care: '돌봄', hope: '희망', fear: '두려움', celebrate: '기쁨',
};

/** 서로 긴장 관계에 있는 꼬리표 쌍 */
export const OPPOSED_TAGS: [Tag, Tag][] = [
  ['start', 'end'], ['change', 'stable'], ['conflict', 'harmony'], ['success', 'loss'], ['freedom', 'bondage'],
  ['illusion', 'clarity'], ['hope', 'fear'], ['rest', 'struggle'], ['wait', 'travel'], ['celebrate', 'loss'],
];
