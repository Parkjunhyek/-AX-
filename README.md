# BMW iFactory AX Smart Factory Simulator

BMW iFactory의 AX(AI Transformation)를 발표/시연용으로 보여주는 인터랙티브 스마트팩토리 관제 시뮬레이터입니다.
실제 센서·AI API 없이 **가상 시뮬레이션 데이터**만으로 동작합니다.

## 기술 스택
React 18 · TypeScript · Tailwind CSS 3 · Recharts · Vite

## 실행 방법
Node.js 18 이상 필요.
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 타입체크 + 프로덕션 빌드 (dist/)
npm run preview    # 빌드 결과 미리보기
```

## 시연 가이드
1. **메인 대시보드**: 공장 OEE, 공정별 생산량, AI 분석 현황, 작업자 알림. 카드를 눌러 각 기능으로 이동.
2. **AIQX**: 우측 상단 `정상 상태 / 불량 발생` 버튼 → 카메라(균열 표시), 소리 스펙트럼, 진동·온도, 판정, 작업자 알림이 즉시 전환.
3. **예지보전**: `정상 운전 / 이상 발생` 버튼 → 3상 전류 그래프 진폭 증가, 소리 분석, 고장 위험도(%)·잔여수명, 정비 알림.
4. **GenAI4Q**: 1~8 Series 선택 → AI가 체크리스트 생성(연출) → 항목별 설명(ⓘ), 합격/불합격/보류 및 메모 입력 → AI 요약 → 최종 검사 보고서(인쇄/TXT 다운로드).
   - 발표용 `전체 합격`, `불합격 1건 포함` 일괄 입력 버튼 제공.
- 각 화면의 상태는 화면을 전환해도 유지되며, 대시보드에 상태·알림이 반영됩니다.

## 구조
```
src/
  App.tsx                 공유 상태(알림, 정상/이상, 진행률)
  types.ts
  hooks/useTicker.ts      주기 갱신 훅, 난수 유틸
  data/inspection.ts      차종별 검사 항목 데이터
  components/
    Sidebar.tsx  Dashboard.tsx  AIQX.tsx  Predictive.tsx  GenAI4Q.tsx  ui.tsx
```
## 참고
- 6 Series는 Gran Turismo 기준 가상 항목입니다. 모든 수치는 가상입니다.
- 1920px 이하 PC 화면에 최적화되어 있습니다.
