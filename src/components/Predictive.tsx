import { useEffect, useRef, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Card, Metric, ToggleButtons } from './ui'
import { fmtTime, rnd, useTicker } from '../hooks/useTicker'

interface Props { abnormal: boolean; onChange: (v: boolean) => void; notify: (level: 'info' | 'warn' | 'critical', msg: string) => void; onAnalyze: () => void }
const BANDS = ['50', '100', '200', '500', '1k', '2k', '4k']
const N = [70, 40, 25, 18, 14, 10, 8]
const A = [72, 52, 48, 60, 66, 58, 44]

const equipment = (abn: boolean) => [
  { name: '컨베이어 모터 M-01', ok: true }, { name: '프레스 서보 M-02', ok: true },
  { name: '조립 로봇 감속기 M-03', ok: !abn }, { name: '냉각 펌프 P-04', ok: true },
]

export default function Predictive({ abnormal, onChange, notify, onAnalyze }: Props) {
  const [cur, setCur] = useState(() => Array.from({ length: 40 }, (_, i) => ({ t: i, a: 12, b: 12, c: 12 })))
  const [risk, setRisk] = useState(6)
  const [spec, setSpec] = useState(N)
  const [rul, setRul] = useState(180)
  const abn = useRef(abnormal); abn.current = abnormal
  const first = useRef(true)
  const phase = useRef(0)

  useTicker(() => {
    const a = abn.current; phase.current += 1
    setCur(p => {
      const t = p[p.length - 1].t + 1
      const amp = a ? 4.5 : 1.2, base = a ? 17 : 12
      const w = (k: number) => +(base + amp * Math.sin(t * 0.9 + k) + rnd(-0.5, 0.5) + (a && t % 7 === 0 ? rnd(3, 6) : 0)).toFixed(2)
      return [...p.slice(1), { t, a: w(0), b: w(2.1), c: w(4.2) }]
    })
    setSpec((a ? A : N).map(v => Math.max(4, Math.min(100, v + rnd(-5, 5)))))
    setRisk(r => { const target = a ? 88 : 6; const nx = r + (target - r) * 0.25 + rnd(-1.5, 1.5); return Math.max(1, Math.min(99, +nx.toFixed(1))) })
    setRul(r => { const target = a ? 6 : 180; return Math.max(1, Math.round(r + (target - r) * 0.2)) })
    onAnalyze()
  }, 1000)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (abnormal) {
      notify('critical', '[예지보전] 로봇 감속기 M-03 이상전류·베어링 마찰음 감지 – 고장 위험 88%, 48시간 내 정비 필요')
      setTimeout(() => notify('warn', '[예지보전] 정비팀 자동 작업지시서 생성 – 예비 베어링 재고 확인 요청'), 1500)
    } else notify('info', '[예지보전] 설비 정상 운전 복귀 – 위험도 감소')
  }, [abnormal]) // eslint-disable-line

  const tone = risk > 70 ? 'bad' : risk > 35 ? 'warn' : 'ok'
  const color = tone === 'bad' ? '#FF4D5E' : tone === 'warn' ? '#F5B83D' : '#2DD4A0'
  const cmp = BANDS.map((b, i) => ({ b, 정상: N[i], 이상: A[i] }))
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold text-white">예지보전 <span className="text-bmw-sky text-base font-normal">Predictive Maintenance</span></h2><p className="text-sm text-slate-400">이상전류와 설비 소리를 AI가 분석해 고장을 사전에 감지합니다.</p></div>
        <ToggleButtons abnormal={abnormal} onChange={onChange} normalLabel="정상 운전" abnormalLabel="이상 발생" />
      </div>
      {abnormal && <div className="pulse-bad border border-bad bg-bad/15 rounded-xl p-4 flex gap-3 items-center"><span className="text-2xl">🔧</span><div><div className="font-bold text-bad">정비 알림 – 조립 로봇 감속기 M-03</div><div className="text-sm">이상전류 패턴과 베어링 마찰음이 감지되었습니다. 정비팀은 48시간 내 점검 및 베어링 교체를 준비하세요.</div></div></div>}
      <div className="grid grid-cols-4 gap-4">
        {equipment(abnormal).map(e => (
          <div key={e.name} className={`panel p-4 ${!e.ok ? 'border-bad pulse-bad' : ''}`}>
            <div className="flex justify-between items-center"><span className="text-3xl inline-block" style={{ display: 'inline-block' }}><span className={`inline-block ${e.ok ? 'spin-slow' : 'spin-fast'}`}>⚙</span></span><Badge tone={e.ok ? 'ok' : 'bad'}>{e.ok ? '정상' : '이상'}</Badge></div>
            <div className="text-sm font-semibold mt-2">{e.name}</div>
            <div className="text-xs text-slate-500 font-mono">{e.ok ? '1,780 rpm · 정상' : '1,640 rpm · 편차 증가'}</div>
          </div>))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card title="전류 데이터 (3상, 실시간)" className="col-span-2">
          <div className="h-60"><ResponsiveContainer><LineChart data={cur}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="t" hide /><YAxis domain={[0, 28]} stroke="#64748b" fontSize={11} unit="A" /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Legend /><ReferenceLine y={20} stroke="#FF4D5E" strokeDasharray="4 4" label={{ value: '경고 20A', fill: '#FF4D5E', fontSize: 10 }} /><Line dataKey="a" name="U상" stroke="#4FA3FF" dot={false} isAnimationActive={false} /><Line dataKey="b" name="V상" stroke="#fff" dot={false} isAnimationActive={false} /><Line dataKey="c" name="W상" stroke="#F5B83D" dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div>
        </Card>
        <Card title="AI 설비 고장 위험도">
          <div className="text-center">
            <div className="text-5xl font-mono font-bold" style={{ color }}>{risk.toFixed(0)}<span className="text-xl">%</span></div>
            <div className="mt-1"><Badge tone={tone}>{tone === 'bad' ? '위험 – 즉시 정비' : tone === 'warn' ? '주의' : '안전'}</Badge></div>
            <div className="h-3 mt-4 rounded-full bg-white/10 overflow-hidden"><div className="h-full transition-all duration-700" style={{ width: `${risk}%`, background: color }} /></div>
            <div className="mt-4 text-sm text-slate-400">예상 잔여 수명(RUL)</div><div className="text-2xl font-mono text-white">{rul}<span className="text-xs text-slate-500 ml-1">일</span></div>
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card title="설비 소리 분석 (실시간)"><div className="h-48"><ResponsiveContainer><AreaChart data={BANDS.map((b, i) => ({ b, v: Math.round(spec[i]) }))}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="b" stroke="#64748b" fontSize={11} /><YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} /><Area dataKey="v" name="음압(dB)" stroke={abnormal ? '#FF4D5E' : '#4FA3FF'} fill={abnormal ? '#FF4D5E' : '#1C69D4'} fillOpacity={0.35} isAnimationActive={false} /></AreaChart></ResponsiveContainer></div><p className="text-xs text-slate-400 mt-2">{abnormal ? 'AI: 500Hz~2kHz 대역 마찰음 증가 → 베어링 마모 패턴' : 'AI: 정상 회전음 패턴'}</p></Card>
        <Card title="정상 vs 이상 소리 비교"><div className="h-48"><ResponsiveContainer><BarChart data={cmp}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="b" stroke="#64748b" fontSize={11} /><YAxis stroke="#64748b" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Legend /><Bar dataKey="정상" fill="#2DD4A0" isAnimationActive={false} /><Bar dataKey="이상" fill="#FF4D5E" isAnimationActive={false} /></BarChart></ResponsiveContainer></div></Card>
        <Card title="AI 진단 결과">
          <ul className="text-sm space-y-2">
            <li className="flex justify-between"><span>전류 패턴</span><Badge tone={abnormal ? 'bad' : 'ok'}>{abnormal ? '불평형·스파이크' : '정상'}</Badge></li>
            <li className="flex justify-between"><span>소리 패턴</span><Badge tone={abnormal ? 'bad' : 'ok'}>{abnormal ? '마찰음 검출' : '정상'}</Badge></li>
            <li className="flex justify-between"><span>추정 원인</span><span className="text-xs">{abnormal ? '베어링 마모' : '-'}</span></li>
            <li className="flex justify-between"><span>권고 조치</span><span className="text-xs text-right">{abnormal ? '48시간 내 정비' : '정기 점검 유지'}</span></li>
          </ul>
          <div className="mt-3"><Metric label="이상 탐지 신뢰도" value={abnormal ? '94.8' : '99.2'} unit="%" tone="blue" /></div>
        </Card>
      </div>
      <p className="text-xs text-slate-600">현재 시각 {fmtTime()} · 모든 값은 가상 시뮬레이션입니다.</p>
    </div>
  )
}
