export interface CheckItem { id: string; category: string; title: string; desc: string }
export const SERIES = ['1', '2', '3', '4', '5', '6', '7', '8'] as const
export const MODEL_INFO: Record<string, { name: string; body: string; special: CheckItem[] }> = {
  '1': { name: 'BMW 1 Series', body: '컴팩트 해치백', special: [
    { id: 'sp1', category: '차체', title: '해치백 테일게이트 단차', desc: '테일게이트와 리어 범퍼 사이 간격이 규정(3.5±0.5mm) 이내인지 확인합니다.' },
    { id: 'sp2', category: '전장', title: '전륜구동 구동축 부트 상태', desc: '드라이브샤프트 부트의 찢어짐 및 그리스 누유 여부를 점검합니다.' } ] },
  '2': { name: 'BMW 2 Series', body: '쿠페 / 그란 쿠페', special: [
    { id: 'sp1', category: '차체', title: '프레임리스 도어 윈도우 실링', desc: '도어 글라스 상승 시 실링 밀착 및 풍절음 발생 여부를 확인합니다.' },
    { id: 'sp2', category: '외관', title: '쿠페 루프라인 도장 품질', desc: '루프 및 C필러 도장면의 오렌지필, 이물 유무를 확인합니다.' } ] },
  '3': { name: 'BMW 3 Series', body: '중형 스포츠 세단', special: [
    { id: 'sp1', category: '주행', title: '스티어링 중립 정렬', desc: '직진 주행 시 핸들 중립 위치와 차량 쏠림 여부를 확인합니다.' },
    { id: 'sp2', category: '전장', title: '커브드 디스플레이 표시 검사', desc: '계기판/인포테인먼트 화면의 픽셀 결함 및 터치 응답을 점검합니다.' } ] },
  '4': { name: 'BMW 4 Series', body: '쿠페 / 컨버터블 / 그란 쿠페', special: [
    { id: 'sp1', category: '외관', title: '키드니 그릴 조립 단차', desc: '대형 키드니 그릴의 장착 정렬과 센서 간섭 여부를 확인합니다.' },
    { id: 'sp2', category: '차체', title: '컨버터블 루프 작동', desc: '소프트탑 개폐 동작, 소음 및 방수 실링 상태를 점검합니다.' } ] },
  '5': { name: 'BMW 5 Series', body: '대형 비즈니스 세단', special: [
    { id: 'sp1', category: '전장', title: '운전자 보조 시스템(ADAS) 캘리브레이션', desc: '전방 카메라·레이더 보정값이 규정 범위 내인지 확인합니다.' },
    { id: 'sp2', category: '실내', title: '뒷좌석 공조 및 편의 기능', desc: '리어 공조 컨트롤과 시트 열선 작동을 확인합니다.' } ] },
  '6': { name: 'BMW 6 Series (Gran Turismo)', body: '그란 투리스모', special: [
    { id: 'sp1', category: '차체', title: '리어 해치 전동 개폐', desc: '전동 테일게이트 개폐 속도와 장애물 감지 기능을 확인합니다.' },
    { id: 'sp2', category: '실내', title: '대형 파노라마 루프 점검', desc: '파노라마 글라스 루프의 작동 및 누수 여부를 확인합니다.' } ] },
  '7': { name: 'BMW 7 Series', body: '플래그십 럭셔리 세단', special: [
    { id: 'sp1', category: '실내', title: '실내 마감 및 가죽 시트', desc: '시트·도어 트림의 스티치, 주름, 오염 여부를 확인합니다.' },
    { id: 'sp2', category: '전장', title: '에어 서스펜션 높이 조절', desc: '차고 조절 동작 및 좌우 차고 편차를 확인합니다.' },
    { id: 'sp3', category: '전장', title: '리어 시어터 스크린', desc: '후석 스크린 전개 동작과 화면 품질을 점검합니다.' } ] },
  '8': { name: 'BMW 8 Series', body: '럭셔리 그랜드 쿠페', special: [
    { id: 'sp1', category: '외관', title: '카본 루프 표면 품질', desc: 'CFRP 루프 표면의 기포, 직조 패턴 불량을 확인합니다.' },
    { id: 'sp2', category: '주행', title: '고성능 브레이크 시스템', desc: '브레이크 디스크/캘리퍼 조립 토크 및 페달 필링을 점검합니다.' } ] },
}
export const COMMON: CheckItem[] = [
  { id: 'c1', category: '외관', title: '차체 도장 및 패널 단차', desc: '전 패널의 도장 결함, 스크래치, 패널 간 단차를 육안 및 게이지로 확인합니다.' },
  { id: 'c2', category: '전장', title: '전조등·후미등 점등', desc: '헤드램프, 테일램프, 방향지시등의 점등 및 레이저/LED 패턴을 확인합니다.' },
  { id: 'c3', category: '안전', title: '에어백·안전벨트 경고등', desc: '시동 시 경고등 소등 및 벨트 프리텐셔너 상태를 확인합니다.' },
  { id: 'c4', category: '주행', title: '타이어 공기압 및 휠 토크', desc: '규정 공기압과 휠 볼트 체결 토크를 확인합니다.' },
  { id: 'c5', category: '실내', title: '실내 소음(NVH) 점검', desc: '시험 주행 중 비정상적인 딸깍임, 떨림, 풍절음 여부를 확인합니다.' },
]
