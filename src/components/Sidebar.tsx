import type { MenuId } from '../types'
const items: { id: MenuId; label: string; icon: string; sub: string }[] = [
  { id: 'dashboard', label: '메인 대시보드', icon: '▣', sub: '공장 전체 현황' },
  { id: 'aiqx', label: 'AIQX', icon: '◉', sub: '소리·센서·비전 품질검사' },
  { id: 'predictive', label: '예지보전', icon: '⚙', sub: '설비 고장 사전 감지' },
  { id: 'genai4q', label: 'GenAI4Q', icon: '✦', sub: '생성형 AI 검사 지원' },
]
export default function Sidebar({ menu, onSelect, alertCount }: { menu: MenuId; onSelect: (m: MenuId) => void; alertCount: number }) {
  return (
    <aside className="w-64 shrink-0 border-r border-bmw-line bg-black/40 flex flex-col min-h-screen">
      <div className="p-5 border-b border-bmw-line flex items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-white relative overflow-hidden shrink-0" style={{ background: 'conic-gradient(#1C69D4 0 25%, #fff 0 50%, #1C69D4 0 75%, #fff 0)' }}>
          <div className="absolute inset-[5px] rounded-full bg-black border border-slate-500" />
        </div>
        <div><div className="font-bold tracking-widest text-white">BMW</div><div className="text-[11px] text-bmw-sky tracking-wider">iFactory AX</div></div>
      </div>
      <nav className="p-3 space-y-1 flex-1">
        {items.map(i => (
          <button key={i.id} onClick={() => onSelect(i.id)} className={`w-full text-left px-3 py-3 rounded-lg flex items-center gap-3 border transition ${menu === i.id ? 'bg-bmw-blue/20 border-bmw-blue text-white' : 'border-transparent hover:bg-white/5 text-slate-400'}`}>
            <span className="text-lg w-6 text-center">{i.icon}</span>
            <span><div className="text-sm font-semibold">{i.label}</div><div className="text-[11px] text-slate-500">{i.sub}</div></span>
          </button>))}
      </nav>
      <div className="p-4 text-xs text-slate-500 border-t border-bmw-line">미처리 알림 <b className="text-warn">{alertCount}</b>건<br />※ 모든 데이터는 가상 시뮬레이션입니다.</div>
    </aside>
  )
}
