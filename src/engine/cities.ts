// 출생지 경도. 시청·도청 소재지 기준 근삿값(소수 둘째 자리).
export interface City {
  id: string;
  name: string;
  longitude: number;
}

export const CITIES: City[] = [
  { id: 'seoul', name: '서울', longitude: 126.98 },
  { id: 'incheon', name: '인천', longitude: 126.71 },
  { id: 'suwon', name: '수원(경기)', longitude: 127.03 },
  { id: 'chuncheon', name: '춘천', longitude: 127.73 },
  { id: 'gangneung', name: '강릉', longitude: 128.88 },
  { id: 'cheongju', name: '청주', longitude: 127.49 },
  { id: 'daejeon', name: '대전', longitude: 127.38 },
  { id: 'sejong', name: '세종', longitude: 127.29 },
  { id: 'jeonju', name: '전주', longitude: 127.15 },
  { id: 'gwangju', name: '광주', longitude: 126.85 },
  { id: 'mokpo', name: '목포', longitude: 126.39 },
  { id: 'daegu', name: '대구', longitude: 128.6 },
  { id: 'andong', name: '안동', longitude: 128.73 },
  { id: 'pohang', name: '포항', longitude: 129.34 },
  { id: 'ulsan', name: '울산', longitude: 129.31 },
  { id: 'busan', name: '부산', longitude: 129.08 },
  { id: 'changwon', name: '창원', longitude: 128.68 },
  { id: 'jeju', name: '제주', longitude: 126.53 },
  { id: 'pyongyang', name: '평양', longitude: 125.75 },
];

export const DEFAULT_CITY = CITIES[0];
