import type { CardData, TopicReadings } from './types';

/** 주제별 해석 11개를 순서대로 받는다: 연애, 속마음, 재회, 결혼, 직장, 이직, 사업, 재물, 인간관계, 학업, 선택 */
export function T(
  love: string, partner: string, reunion: string, marriage: string, work: string, jobChange: string,
  business: string, money: string, relations: string, study: string, decision: string,
): TopicReadings {
  return { love, partner, reunion, marriage, work, jobChange, business, money, relations, study, decision };
}

/** 위치별 해석: 현재, 장애물, 조언, 결과 */
export function A(present: string, obstacle: string, advice: string, outcome: string) {
  return { present, obstacle, advice, outcome };
}

export type CardInput = Omit<CardData, 'arcana' | 'suit' | 'id'>;
