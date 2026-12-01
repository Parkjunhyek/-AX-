import { useEffect, useRef, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Card, Metric, ToggleButtons } from './ui'
import { fmtTime, rnd, useTicker } from '../hooks/useTicker'

interface Props { abnormal: boolean; onChange: (v: boolean) => void; notify: (level: 'info' | 'warn' | 'critical', msg: string) => void; onAnalyze: () => void }
const BANDS = ['0.5k', '1k', '2k', '4k', '8k', '12k', '16k']
const NORMAL_SPEC = [62, 78, 70, 48, 30, 20, 12]
const ABN_SPEC = [64, 76, 72, 66, 74, 70, 52]

function PartView({ abnormal, scanning }: { abnormal: boolean; scanning: boolean }) {
  return (
    <svg viewBox="0 0 240 160" className="w-full h-56 bg-black rounded-lg border border-bmw-line">
      <defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a97a8" /><stop offset="1" stopColor="#3a4452" /></linearGradient></defs>
      <circle cx="120" cy="80" r="60" fill="url(#metal)" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="120" cy="80" r="22" fill="#0b0f14" stroke="#cbd5e1" />
      {[0, 72, 144, 216, 288].map(a => <circle key={a} cx={120 + 40 * Math.cos(a * Math.PI / 180)} cy={80 + 40 * Math.sin(a * Math.PI / 180)} r="5" fill="#0b0f14" />)}
      {abnormal && <>
        <path d="M150 38 L162 62 L156 74 L170 96" stroke="#ff4d5e" strokeWidth="2.5" fill="none" />
        <rect x="140" y="30" width="44" height="72" fill="none" stroke="#ff4d5e" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="142" y="26" fill="#ff4d5e" fontSize="9">균열 97.2%</text>
        <circle cx="86" cy="112" r="6" fill="#222" stroke="#ff4d5e" /><text x="60" y="130" fill="#ff4d5e" fontSize="9">표면 흠집</text></>}
      {!abnormal && <rect x="52" y="18" width="136" height="124" fill="none" stroke="#2dd4a0" strokeWidth="1.5" strokeDasharray="4 3" />}
      {scanning && <rect x="0" y="0" width="240" height="2" fill="#4FA3FF" opacity=".8"><animate attributeName="y" from="0" to="158" dur="1.6s" repeatCount="indefinite" /></rect>}
      <text x="6" y="12" fill="#4FA3FF" fontSize="9">CAM-01 · 1920x1080 · 30fps</text>
    </svg>
  )
}

export default function AIQX({ abnormal, onChange, notify, onAnalyze }: Props) {
  const [data, setData] = useState(() => Array.from({ length: 30 }, (_, i) => ({ t: i, vib: 2.1, temp: 52 })))
  const [spec, setSpec] = useState(NORMAL_SPEC)
  const [parts, setParts] = useState<number[]>([1, 2, 3, 4, 5])
  const [score, setScore] = useState(98)
  const [defects, setDefects] = useState(0)
  const [total, setTotal] = useState(1240)
  const [log, setLog] = useState<string[]>([])
  const abn = useRef(abnormal); abn.current = abnormal
  const first = useRef(true)

  useTicker(() => {
    const a = abn.current
    setData(p => [...p.slice(1), { t: p[p.length - 1].t + 1, vib: +(a ? rnd(5.5, 9) : rnd(1.8, 2.6)).toFixed(2), temp: +(a ? rnd(74, 86) : rnd(50, 56)).toFixed(1) }])
    setSpec((a ? ABN_SPEC : NORMAL_SPEC).map(v => Math.max(5, Math.min(100, v + rnd(-6, 6)))))
    setScore(+(a ? rnd(21, 38) : rnd(95, 99.5)).toFixed(1))
    setTotal(t => t + 1); if (a) setDefects(d => d + 1)
    onAnalyze()
  }, 1000)
  useTicker(() => setParts(p => p.map(x => (x + 1) % 12)), 800)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    const t = fmtTime()
    if (abnormal) {
      notify('critical', '[AIQX] 용접부 균열 의심 부품 감지 – 해당 부품 라인 분리 및 재검사 요청')
      setLog(l => [`${t} 불량 감지: 카메라(균열)·소리(고주파 이상)·진동 임계치 초과 → 작업자 호출`, ...l])
    } else {
      notify('info', '[AIQX] 정상 상태 복귀 – 품질 지표 안정')
      setLog(l => [`${t} 정상 복귀: 전 센서 기준치 이내`, ...l])
    }
  }, [abnormal]) // eslint-disable-line

  const cmp = BANDS.map((b, i) => ({ b, 정상: NORMAL_SPEC[i], 불량: ABN_SPEC[i], 현재: Math.round(spec[i]) }))
  const last = data[data.length - 1]
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold text-white">AIQX <span className="text-bmw-sky text-base font-normal">AI Quality eXcellence</span></h2><p className="text-sm text-slate-400">소리·센서·카메라 데이터를 융합해 AI가 부품 품질을 실시간 판정합니다.</p></div>
        <ToggleButtons abnormal={abnormal} onChange={onChange} normalLabel="정상 상태" abnormalLabel="불량 발생" />
      </div>
      {abnormal && <div className="pulse-bad border border-bad bg-bad/15 rounded-xl p-4 flex items-center gap-3"><span className="text-2xl">🚨</span><div><div className="font-bold text-bad">작업자 알림 – 불량 감지</div><div className="text-sm">3번 검사 스테이션 부품에서 이상이 감지되었습니다. 해당 부품을 분리하고 수동 재검사를 진행하세요.</div></div></div>}
      <Card title="자동차 부품 생산라인" right={<Badge tone={abnormal ? 'bad' : 'ok'}>{abnormal ? '불량 의심' : '정상 가동'}</Badge>}>
        <div className="grid grid-cols-5 text-center text-xs text-slate-400 mb-2">{['① 소재 투입', '② 가공/용접', '③ AI 검사 스테이션', '④ 판정', '⑤ 출하/분리'].map(s => <div key={s}>{s}</div>)}</div>
        <div className="relative h-20 rounded-lg belt overflow-hidden border border-bmw-line">
          {parts.map((x, i) => {
            const bad = abnormal && x >= 5 && i % 2 === 0
            return <div key={i} className={`absolute top-5 w-10 h-10 rounded-full border-2 transition-all duration-700 ease-linear flex items-center justify-center text-[10px] ${bad ? 'bg-bad/30 border-bad text-bad' : 'bg-slate-500/30 border-slate-300 text-slate-200'}`} style={{ left: `${x * 8.3 + 1}%` }}>{bad ? 'NG' : '⚙'}</div>
          })}
          <div className="absolute top-0 bottom-0 left-[41%] w-[16%] border-x-2 border-bmw-blue bg-bmw-blue/10 flex items-start justify-center text-[10px] text-bmw-sky">📷 🎤 🌡 검사 구간</div>
        </div>
      </Card>
      <div className="grid grid-cols-4 gap-4">
        <Metric label="AI 품질 점수" value={score} unit="/100" tone={abnormal ? 'bad' : 'ok'} />
        <Metric label="검사 수량" value={total.toLocaleString()} unit="개" tone="blue" />
        <Metric label="누적 불량" value={defects} unit="개" tone={defects ? 'bad' : 'ok'} />
        <Metric label="판정" value={abnormal ? 'NG' : 'OK'} tone={abnormal ? 'bad' : 'ok'} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card title="카메라 외관 검사"><PartView abnormal={abnormal} scanning /><p className="text-xs text-slate-400 mt-2">{abnormal ? '비전 AI: 표면 균열 및 흠집 패턴 검출' : '비전 AI: 표면 결함 없음, 치수 공차 이내'}</p></Card>
        <Card title="소리 데이터 분석 (주파수 스펙트럼)"><div className="h-56"><ResponsiveContainer><BarChart data={BANDS.map((b, i) => ({ b, v: Math.round(spec[i]) }))}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="b" stroke="#64748b" fontSize={11} /><YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Bar dataKey="v" name="음압(dB)" fill={abnormal ? '#FF4D5E' : '#1C69D4'} isAnimationActive={false} radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div><p className="text-xs text-slate-400 mt-2">{abnormal ? '4kHz 이상 고주파 대역 비정상 상승 (균열음 패턴)' : '정상 가공음 패턴과 일치'}</p></Card>
        <Card title="진동 · 온도 센서"><div className="h-56"><ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="t" hide /><YAxis yAxisId="l" domain={[0, 10]} stroke="#4FA3FF" fontSize={11} /><YAxis yAxisId="r" orientation="right" domain={[40, 95]} stroke="#F5B83D" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Legend /><Line yAxisId="l" dataKey="vib" name="진동(mm/s)" stroke="#4FA3FF" dot={false} isAnimationActive={false} /><Line yAxisId="r" dataKey="temp" name="온도(°C)" stroke="#F5B83D" dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div><p className="text-xs text-slate-400 mt-2 font-mono">현재 진동 {last.vib} mm/s · 온도 {last.temp} °C</p></Card>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card title="정상 vs 불량 데이터 비교">
          <div className="h-48"><ResponsiveContainer><BarChart data={cmp}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="b" stroke="#64748b" fontSize={11} /><YAxis stroke="#64748b" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Legend /><Bar dataKey="정상" fill="#2DD4A0" isAnimationActive={false} /><Bar dataKey="불량" fill="#FF4D5E" isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
          <table className="w-full text-sm mt-3"><thead><tr className="text-slate-500 text-left"><th>항목</th><th>정상 기준</th><th>불량 패턴</th></tr></thead><tbody className="font-mono text-xs">
            <tr><td>진동</td><td className="text-ok">1.8–2.6 mm/s</td><td className="text-bad">5.5–9.0 mm/s</td></tr>
            <tr><td>온도</td><td className="text-ok">50–56 °C</td><td className="text-bad">74–86 °C</td></tr>
            <tr><td>소리(고주파)</td><td className="text-ok">낮음</td><td className="text-bad">4kHz+ 급상승</td></tr>
            <tr><td>외관</td><td className="text-ok">결함 없음</td><td className="text-bad">균열/흠집</td></tr></tbody></table>
        </Card>
        <Card title="AI 품질 분석 결과">
          <div className={`p-4 rounded-lg border ${abnormal ? 'border-bad bg-bad/10' : 'border-ok/50 bg-ok/10'}`}>
            <div className={`text-lg font-bold ${abnormal ? 'text-bad' : 'text-ok'}`}>{abnormal ? '❌ 불량 판정 (신뢰도 96.4%)' : '✅ 양품 판정 (신뢰도 99.1%)'}</div>
            <ul className="text-sm mt-2 space-y-1 text-slate-300">
              <li>• 비전: {abnormal ? '균열·흠집 검출' : '이상 없음'}</li>
              <li>• 음향: {abnormal ? '고주파 이상음 탐지' : '정상 패턴'}</li>
              <li>• 센서: {abnormal ? '진동·온도 임계치 초과' : '기준 범위 이내'}</li>
              <li className="pt-1 text-bmw-sky">▶ 권고: {abnormal ? '라인 정지 없이 해당 부품 분리 → 재검사 → 공정 파라미터 점검' : '현 공정 조건 유지'}</li>
            </ul>
          </div>
          <div className="mt-3 text-xs text-slate-500">분석 로그</div>
          <div className="space-y-1 text-xs font-mono max-h-28 overflow-auto">{log.length === 0 ? <div className="text-slate-600">버튼을 눌러 시나리오를 전환하세요.</div> : log.map((l, i) => <div key={i}>{l}</div>)}</div>
        </Card>
      </div>
    </div>
  )
}
