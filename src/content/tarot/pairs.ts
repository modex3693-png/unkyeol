// 자주 함께 해석되는 카드 조합. 현대 상담 관행에 따른 해석이며 원전의 내용은 아니에요.
export interface PairRule {
  a: string;
  b: string;
  kind: 'strengthen' | 'tension' | 'transform';
  title: string;
  text: string;
}

export const PAIRS: PairRule[] = [
  { a: 'maj-16', b: 'maj-17', kind: 'transform', title: '무너진 자리에 뜨는 별', text: '갑작스러운 무너짐 뒤에 회복과 희망이 찾아오는 흐름이에요. 지금의 충격은 더 진실한 희망을 위한 정리일 수 있어요.' },
  { a: 'maj-13', b: 'maj-19', kind: 'transform', title: '끝 다음의 햇살', text: '하나가 끝나야 밝은 새 국면이 열려요. 정리를 두려워하지 않으면 회복이 빨라요.' },
  { a: 'maj-13', b: 'maj-20', kind: 'transform', title: '끝맺음과 재기', text: '한 시기를 끝내고 새로운 부름에 응답하는 흐름이에요. 같은 실수를 반복하지 않는 재시작이 가능해요.' },
  { a: 'maj-13', b: 'maj-16', kind: 'strengthen', title: '피할 수 없는 큰 변화', text: '변화의 기운이 겹쳐 있어요. 붙잡기보다 변화를 받아들이고 안전한 기반부터 챙기는 것이 좋아요.' },
  { a: 'maj-10', b: 'maj-16', kind: 'strengthen', title: '급격한 전환', text: '흐름이 빠르고 크게 바뀌는 조합이에요. 예상 밖의 일에 대비해 여유를 남겨 두세요.' },
  { a: 'maj-06', b: 'maj-15', kind: 'tension', title: '사랑과 집착의 경계', text: '강한 끌림이 있지만 그것이 자유로운 사랑인지 서로를 묶는 집착인지 살펴야 해요.' },
  { a: 'maj-18', b: 'maj-19', kind: 'transform', title: '밤이 지나고 해가 뜸', text: '불확실하고 불안한 시간이 지나 모든 것이 분명해지는 흐름이에요.' },
  { a: 'maj-02', b: 'maj-18', kind: 'strengthen', title: '드러나지 않은 것', text: '아직 보이지 않는 정보와 직감이 강조돼요. 서두르기보다 확인하며 기다릴 때예요.' },
  { a: 'maj-00', b: 'wan-01', kind: 'strengthen', title: '강한 새 출발', text: '새로운 시작의 기운이 겹쳐 있어요. 망설이던 일을 시작하기 아주 좋은 신호예요.' },
  { a: 'maj-01', b: 'maj-21', kind: 'transform', title: '시작에서 완성까지', text: '의지로 시작한 일이 완성에 이르는 흐름이에요. 실행력이 결실로 이어져요.' },
  { a: 'maj-07', b: 'wan-06', kind: 'strengthen', title: '분명한 승리', text: '전진과 승리의 기운이 겹쳐 있어요. 목표를 향해 밀고 나가면 인정받는 결과가 나와요.' },
  { a: 'maj-19', b: 'cup-09', kind: 'strengthen', title: '바라던 기쁨', text: '기쁨과 소원 성취가 겹쳐 있어요. 매우 밝은 흐름이에요.' },
  { a: 'cup-02', b: 'maj-06', kind: 'strengthen', title: '마음이 통하는 결합', text: '서로 마음이 통하는 연결이 강하게 나타나요. 관계가 한 단계 깊어질 수 있어요.' },
  { a: 'cup-10', b: 'pen-10', kind: 'strengthen', title: '마음과 생활의 안정', text: '정서적 행복과 현실적인 안정이 함께 있는 조합이에요. 가정과 장기적인 미래에 좋아요.' },
  { a: 'swo-03', b: 'cup-02', kind: 'tension', title: '사랑 속의 상처', text: '마음이 통하는 관계 안에 아픈 말이나 상처가 함께 있어요. 상처를 솔직하게 다뤄야 관계가 지켜져요.' },
  { a: 'swo-03', b: 'maj-06', kind: 'tension', title: '선택이 남긴 아픔', text: '사랑이나 선택의 문제에 상처가 얽혀 있어요. 무엇이 아팠는지 정직하게 바라보세요.' },
  { a: 'swo-03', b: 'cup-05', kind: 'strengthen', title: '깊은 슬픔', text: '상실과 상처가 겹쳐 슬픔이 커요. 충분히 슬퍼하고 회복의 시간을 주세요.' },
  { a: 'maj-12', b: 'swo-04', kind: 'strengthen', title: '멈춤이 필요한 때', text: '멈춤과 휴식의 기운이 겹쳐 있어요. 지금은 움직이기보다 쉬며 관점을 바꿀 때예요.' },
  { a: 'maj-09', b: 'swo-04', kind: 'strengthen', title: '홀로 회복하는 시간', text: '혼자만의 시간과 회복이 강조돼요. 고립되지 않을 정도의 연결은 유지하세요.' },
  { a: 'maj-15', b: 'pen-04', kind: 'strengthen', title: '물질에 대한 집착', text: '돈이나 소유에 대한 집착이 강조돼요. 무엇을 잃을까 두려운지 정직하게 보세요.' },
  { a: 'maj-15', b: 'swo-08', kind: 'strengthen', title: '스스로 만든 속박', text: '갇혀 있다는 느낌이 겹쳐 있어요. 사슬과 끈이 생각보다 느슨하다는 걸 기억하세요.' },
  { a: 'pen-01', b: 'maj-10', kind: 'strengthen', title: '재정적 기회', text: '현실적인 기회와 행운의 흐름이 만나요. 돈과 일에서 기회를 잡기 좋아요.' },
  { a: 'wan-08', b: 'cup-12', kind: 'strengthen', title: '빠르게 도착하는 마음', text: '빠른 소식과 낭만적인 제안이 겹쳐 있어요. 연락이나 고백이 곧 올 수 있어요.' },
  { a: 'maj-11', b: 'maj-20', kind: 'strengthen', title: '공정한 판단과 결론', text: '판단과 결정의 기운이 겹쳐 있어요. 서류, 평가, 공식적인 결론과 관련이 깊어요.' },
  { a: 'swo-10', b: 'maj-17', kind: 'transform', title: '바닥 뒤의 희망', text: '가장 힘든 지점을 지나 회복과 희망이 시작돼요.' },
  { a: 'cup-08', b: 'swo-06', kind: 'strengthen', title: '떠나는 여정', text: '익숙한 곳을 떠나 이동하는 흐름이 강해요. 떠남이 회복의 시작이 돼요.' },
  { a: 'swo-09', b: 'maj-18', kind: 'strengthen', title: '불안의 증폭', text: '걱정과 불확실함이 겹쳐 불안이 커져 있어요. 상상과 사실을 구분하는 것이 가장 중요해요.' },
  { a: 'pen-05', b: 'pen-06', kind: 'transform', title: '어려움 뒤의 도움', text: '결핍과 어려움 다음에 도움과 나눔이 오는 흐름이에요. 도움을 청하면 손길이 닿아요.' },
  { a: 'maj-03', b: 'maj-04', kind: 'strengthen', title: '돌봄과 질서의 균형', text: '풍요로운 돌봄과 단단한 질서가 함께 있어 안정된 기반을 만들어요.' },
  { a: 'cup-07', b: 'maj-18', kind: 'strengthen', title: '환상과 착각', text: '현실성 없는 기대와 불확실함이 겹쳐 있어요. 확인되지 않은 것을 믿지 마세요.' },
  { a: 'swo-02', b: 'maj-06', kind: 'tension', title: '미뤄 둔 선택', text: '중요한 선택 앞에서 결정을 피하고 있어요. 눈가리개를 벗고 마음이 원하는 것을 볼 때예요.' },
  { a: 'maj-08', b: 'wan-09', kind: 'strengthen', title: '버티는 힘', text: '인내와 끈기가 겹쳐 있어요. 지쳐도 조금만 더 버티면 넘을 수 있어요.' },
  { a: 'maj-14', b: 'cup-06', kind: 'strengthen', title: '천천히 아무는 마음', text: '조화와 다정한 기억이 만나 관계와 마음이 천천히 회복돼요.' },
  { a: 'wan-10', b: 'swo-04', kind: 'transform', title: '짐을 내려놓을 때', text: '과한 책임 다음에 휴식이 필요하다는 신호예요. 쉬어야 다시 갈 수 있어요.' },
];
