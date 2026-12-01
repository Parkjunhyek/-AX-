import type { ReactNode } from 'react'
import type { AlertItem } from '../types'
export const Card = ({ title, right, children, className = '' }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`panel p-4 ${className}`}>
    {title && <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold tracking-wide text-slate-300"><span className="inline-block w-1 h-3 bg-bmw-blue mr-2 align-middle" />{title}</h3>{right}</div>}
    {children}
  </section>
)
export const Badge = ({ tone, children }: { tone: 'ok' | 'warn' | 'bad' | 'blue'; children: ReactNode }) => {
  const c = { ok: 'text-ok border-ok/40 bg-ok/10', warn: 'text-warn border-warn/40 bg-warn/10', bad: 'text-bad border-bad/40 bg-bad/10', blue: 'text-bmw-sky border-bmw-blue/40 bg-bmw-blue/10' }[tone]
  return <span className={`text-xs px-2 py-0.5 rounded-full border ${c}`}>{children}</span>
}
export const Metric = ({ label, value, unit, tone = 'ok' }: { label: string; value: string | number; unit?: string; tone?: 'ok' | 'warn' | 'bad' | 'blue' }) => {
  const c = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad', blue: 'text-bmw-sky' }[tone]
  return <div className="panel p-3"><div className="text-xs text-slate-400">{label}</div><div className={`text-2xl font-mono font-bold ${c}`}>{value}<span className="text-xs ml-1 text-slate-500">{unit}</span></div></div>
}
export const ToggleButtons = ({ abnormal, onChange, normalLabel, abnormalLabel }: { abnormal: boolean; onChange: (v: boolean) => void; normalLabel: string; abnormalLabel: string }) => (
  <div className="flex gap-2">
    <button onClick={() => onChange(false)} className={`btn ${!abnormal ? 'bg-ok/20 border-ok text-ok' : 'border-bmw-line text-slate-400 hover:border-slate-500'}`}>✔ {normalLabel}</button>
    <button onClick={() => onChange(true)} className={`btn ${abnormal ? 'bg-bad/20 border-bad text-bad' : 'border-bmw-line text-slate-400 hover:border-slate-500'}`}>⚠ {abnormalLabel}</button>
  </div>
)
export const AlertList = ({ alerts, max = 6 }: { alerts: AlertItem[]; max?: number }) => (
  <div className="space-y-2">
    {alerts.length === 0 && <div className="text-sm text-slate-500">현재 알림이 없습니다.</div>}
    {alerts.slice(0, max).map(a => (
      <div key={a.id} className={`flex gap-3 items-start text-sm p-2 rounded-lg border ${a.level === 'critical' ? 'border-bad/50 bg-bad/10' : a.level === 'warn' ? 'border-warn/40 bg-warn/10' : 'border-bmw-line bg-white/5'}`}>
        <span className="text-xs font-mono text-slate-500 pt-0.5">{a.time}</span>
        <Badge tone={a.level === 'critical' ? 'bad' : a.level === 'warn' ? 'warn' : 'blue'}>{a.source}</Badge>
        <span className="flex-1">{a.message}</span>
      </div>))}
  </div>
)
