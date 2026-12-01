import { useCallback, useRef, useState } from 'react'
import type { AlertItem, Level, MenuId, ModuleStatus } from './types'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import AIQX from './components/AIQX'
import Predictive from './components/Predictive'
import GenAI4Q from './components/GenAI4Q'
import { fmtTime, useTicker } from './hooks/useTicker'

export default function App() {
  const [menu, setMenu] = useState<MenuId>('dashboard')
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [aiqxAbn, setAiqxAbn] = useState(false)
  const [pmAbn, setPmAbn] = useState(false)
  const [gen, setGen] = useState({ done: 0, total: 0 })
  const [analyses, setAnalyses] = useState(12480)
  const [clock, setClock] = useState(fmtTime())
  const id = useRef(0)
  useTicker(() => setClock(fmtTime()), 1000)

  const notifyAs = (source: AlertItem['source']) => (level: Level, message: string) =>
    setAlerts(a => [{ id: ++id.current, time: fmtTime(), source, level, message }, ...a].slice(0, 30))
  const nAiqx = useCallback(notifyAs('AIQX'), []) // eslint-disable-line
  const nPm = useCallback(notifyAs('예지보전'), []) // eslint-disable-line
  const nGen = useCallback(notifyAs('GenAI4Q'), []) // eslint-disable-line
  const bump = useCallback(() => setAnalyses(n => n + 1), [])
  const onProgress = useCallback((done: number, total: number) => setGen({ done, total }), [])
  const status: ModuleStatus = { aiqxAbnormal: aiqxAbn, pmAbnormal: pmAbn, genDone: gen.done, genTotal: gen.total, analyses }
  const warn = alerts.filter(a => a.level !== 'info').length

  return (
    <div className="flex">
      <Sidebar menu={menu} onSelect={setMenu} alertCount={warn} />
      <main className="flex-1 min-w-0">
        <header className="h-14 border-b border-bmw-line px-6 flex items-center justify-between bg-black/30 sticky top-0 z-40 backdrop-blur">
          <div className="text-sm text-slate-400">BMW iFactory AX Smart Factory Simulator</div>
          <div className="flex items-center gap-4 text-sm"><span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ok animate-pulse" />시뮬레이션 LIVE</span><span className="font-mono text-bmw-sky">{clock}</span></div>
        </header>
        <div className="p-6 max-w-[1600px] mx-auto">
          {menu === 'dashboard' && <Dashboard status={status} alerts={alerts} onSelect={setMenu} onClear={() => setAlerts([])} />}
          {/* 각 화면은 상태 보존을 위해 숨김 처리 방식으로 유지 */}
          <div className={menu === 'aiqx' ? '' : 'hidden'}><AIQX abnormal={aiqxAbn} onChange={setAiqxAbn} notify={nAiqx} onAnalyze={bump} /></div>
          <div className={menu === 'predictive' ? '' : 'hidden'}><Predictive abnormal={pmAbn} onChange={setPmAbn} notify={nPm} onAnalyze={bump} /></div>
          <div className={menu === 'genai4q' ? '' : 'hidden'}><GenAI4Q onProgress={onProgress} notify={nGen} onAnalyze={bump} /></div>
        </div>
      </main>
    </div>
  )
}
