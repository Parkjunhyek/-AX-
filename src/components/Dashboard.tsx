import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AlertItem, MenuId, ModuleStatus } from '../types'
import { AlertList, Badge, Card, Metric } from './ui'
import { rnd, useTicker } from '../hooks/useTicker'

export default function Dashboard({ status, alerts, onSelect, onClear }: { status: ModuleStatus; alerts: AlertItem[]; onSelect: (m: MenuId) => void; onClear: () => void }) {
  const [oee, setOee] = useState(() => Array.from({ length: 20 }, (_, i) => ({ t: i, v: 90 + Math.random() * 4 })))
  useTicker(() => setOee(p => [...p.slice(1), { t: p[p.length - 1].t + 1, v: +(status.aiqxAbnormal || status.pmAbnormal ? rnd(82, 88) : rnd(91, 95)).toFixed(1) }]), 1500)
  const anyBad = status.aiqxAbnormal || status.pmAbnormal
  const lines = [
    { name: '프레스', output: 118 }, { name: '차체', output: 104 }, { name: '도장', output: 96 }, { name: '조립', output: status.aiqxAbnormal ? 82 : 101 }, { name: '검수', output: status.genDone > 0 ? 99 : 93 },
  ]
  const cards: { id: MenuId; title: string; desc: string; abnormal: boolean; text: string; detail: string }[] = [
    { id: 'aiqx', title: 'AIQX', desc: '소리·센서·카메라 기반 AI 품질 검사', abnormal: status.aiqxAbnormal, text: status.aiqxAbnormal ? '불량 감지' : '정상 가동', detail: status.aiqxAbnormal ? '결함 의심 부품 검출 중' : '불량률 0.3% 이내' },
    { id: 'predictive', title: '예지보전', desc: '이상전류·소리 기반 설비 고장 예측', abnormal: status.pmAbnormal, text: status.pmAbnormal ? '정비 필요' : '정상 가동', detail: status.pmAbnormal ? '모터 베어링 이상 징후' : '설비 12대 모두 정상' },
    { id: 'genai4q', title: 'GenAI4Q', desc: '생성형 AI 차량별 검사 항목 제공', abnormal: false, text: '대기/운영 중', detail: `검사 항목 ${status.genDone}/${status.genTotal} 완료` },
  ]
  return (
    <div className="space-y-5">
      <div className="panel p-6 bg-gradient-to-r from-bmw-blue/20 via-transparent to-transparent">
        <div className="text-bmw-sky text-xs tracking-[0.3em] mb-1">SMART FACTORY CONTROL CENTER</div>
        <h1 className="text-3xl font-bold text-white">BMW iFactory AX Simulator</h1>
        <p className="text-slate-400 mt-1 text-sm">AI Transformation으로 구현하는 스마트팩토리 – 공장 전체 운영 현황</p>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <Metric label="공장 가동률 (OEE)" value={oee[oee.length - 1].v} unit="%" tone={anyBad ? 'warn' : 'ok'} />
        <Metric label="오늘 생산량" value={anyBad ? 412 : 468} unit="대" tone="blue" />
        <Metric label="AI 분석 건수" value={status.analyses.toLocaleString()} unit="건" tone="blue" />
        <Metric label="미처리 작업자 알림" value={alerts.length} unit="건" tone={alerts.length ? 'warn' : 'ok'} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {cards.map(c => (
          <button key={c.id} onClick={() => onSelect(c.id)} className={`panel p-5 text-left hover:border-bmw-blue transition ${c.abnormal ? 'border-bad/60' : ''}`}>
            <div className="flex justify-between items-center"><span className="text-xl font-bold text-white">{c.title}</span><Badge tone={c.abnormal ? 'bad' : 'ok'}>{c.text}</Badge></div>
            <p className="text-sm text-slate-400 mt-2">{c.desc}</p>
            <p className={`text-sm mt-3 font-mono ${c.abnormal ? 'text-bad' : 'text-ok'}`}>{c.detail}</p>
            <div className="mt-3 text-xs text-bmw-sky">시뮬레이션 열기 →</div>
          </button>))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card title="OEE 추이" className="col-span-1"><div className="h-52"><ResponsiveContainer><AreaChart data={oee}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="t" hide /><YAxis domain={[75, 100]} stroke="#64748b" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Area dataKey="v" stroke="#4FA3FF" fill="#1C69D4" fillOpacity={0.3} isAnimationActive={false} /></AreaChart></ResponsiveContainer></div></Card>
        <Card title="공정별 생산량" className="col-span-1"><div className="h-52"><ResponsiveContainer><BarChart data={lines}><CartesianGrid stroke="#1E2733" /><XAxis dataKey="name" stroke="#64748b" fontSize={11} /><YAxis stroke="#64748b" fontSize={11} /><Tooltip contentStyle={{ background: '#0E131B', border: '1px solid #1E2733' }} /><Bar dataKey="output" fill="#1C69D4" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
        <Card title="AI 분석 현황" className="col-span-1">
          <ul className="text-sm space-y-2">
            <li className="flex justify-between"><span>AIQX 품질 분석</span><span className="font-mono text-bmw-sky">{Math.floor(status.analyses * 0.6).toLocaleString()}</span></li>
            <li className="flex justify-between"><span>예지보전 이상 탐지</span><span className="font-mono text-bmw-sky">{Math.floor(status.analyses * 0.3).toLocaleString()}</span></li>
            <li className="flex justify-between"><span>GenAI4Q 검사 안내</span><span className="font-mono text-bmw-sky">{Math.floor(status.analyses * 0.1).toLocaleString()}</span></li>
            <li className="flex justify-between border-t border-bmw-line pt-2"><span>AI 모델 상태</span><Badge tone="ok">전 모델 정상</Badge></li>
          </ul>
        </Card>
      </div>
      <Card title="작업자 알림 현황" right={<button onClick={onClear} className="text-xs text-slate-400 hover:text-white">모두 확인 처리</button>}><AlertList alerts={alerts} /></Card>
    </div>
  )
}
