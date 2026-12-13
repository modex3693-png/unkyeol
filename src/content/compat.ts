export type RelationType = 'lover' | 'spouse' | 'friend' | 'coworker' | 'partner';
export const RELATION_LABEL: Record<RelationType, string> = {
  lover: '연인', spouse: '부부', friend: '친구', coworker: '직장 동료', partner: '사업 파트너',
};

export function scoreHeadline(score: number, rel: RelationType) {
  const who = RELATION_LABEL[rel];
  if (score >= 88) return `서로를 빛나게 하는 ${who} 궁합`;
  if (score >= 78) return `함께할수록 편안해지는 ${who} 궁합`;
  if (score >= 68) return `서로 배울 점이 많은 ${who} 궁합`;
  return `다름을 이해하면 단단해지는 ${who} 궁합`;
}

/** 상대가 나에게 어떤 십성으로 오는지에 따른 관계 해석 */
export const GOD_ROLE: Record<string, string> = {
  비견: '나와 닮은 동료 같은 사람이에요. 대등하게 의지할 수 있지만 서로 양보가 필요해요.',
  겁재: '함께 있으면 의욕이 커지는 사람이에요. 경쟁심이 생길 수 있어 역할을 나누면 좋아요.',
  식신: '함께 있으면 마음이 편하고 즐거운 사람이에요. 내가 자연스럽게 챙겨주게 돼요.',
  상관: '나의 새로운 면을 끌어내는 사람이에요. 솔직한 말이 오가니 표현을 부드럽게 다듬어요.',
  편재: '활력과 새로운 기회를 가져다주는 사람이에요. 함께 움직일 때 즐거움이 커요.',
  정재: '현실적으로 안정감을 주는 사람이에요. 차근차근 함께 쌓아가는 관계에 잘 맞아요.',
  편관: '나를 단단하게 단련시키는 사람이에요. 긴장감이 있지만 함께 성장할 수 있어요.',
  정관: '믿음직하고 기준이 되어주는 사람이에요. 서로 예의와 신뢰를 지키면 오래가요.',
  편인: '독특한 시각과 영감을 주는 사람이에요. 깊은 대화를 나눌수록 가까워져요.',
  정인: '나를 이해하고 보살펴주는 사람이에요. 곁에 있으면 마음이 놓여요.',
};

export const RELATION_ADVICE: Record<RelationType, { good: string; care: string }> = {
  lover: { good: '함께하는 새로운 경험이 관계를 더 설레게 해요. 작은 기념일을 챙겨 보세요.', care: '서운한 마음은 그날 바로 가볍게 이야기하는 습관이 좋아요.' },
  spouse: { good: '집안일과 돈 관리처럼 생활의 역할을 분명히 나누면 서로의 장점이 살아나요.', care: '바쁠수록 둘만의 대화 시간을 일정에 넣어 두세요.' },
  friend: { good: '서로 다른 관심사를 공유하면 오래도록 새로운 친구처럼 지낼 수 있어요.', care: '돈 거래나 큰 부탁은 서로 부담이 없는 선에서 정해 두세요.' },
  coworker: { good: '각자 잘하는 일을 맡으면 함께 낸 결과가 훨씬 좋아져요.', care: '업무 기준과 마감은 말보다 기록으로 맞춰 두면 오해가 줄어요.' },
  partner: { good: '한 사람은 방향을, 한 사람은 실행을 맡는 구조가 잘 맞을 수 있어요.', care: '지분, 역할, 의사결정 방식은 처음부터 문서로 정리해 두세요.' },
};
