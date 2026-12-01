import { useEffect, useRef, useState } from 'react'
import { Badge, Card } from './ui'
import { COMMON, MODEL_INFO, SERIES, type CheckItem } from '../data/inspection'
import { fmtTime } from '../hooks/useTicker'

type Verdict = '' | '합격' | '불합격' | '보류'
interface Result { verdict: Verdict; note: string }
interface Props { onProgress: (done: number, total: number) => void; notify: (level: 'info' | 'warn' | 'critical', msg: string) => void; onAnalyze: () => void }

export default function GenAI4Q({ onProgress, notify, onAnalyze }: Props) {
  const [series, setSeries] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [items, setItems] = useState<CheckItem[]>([])
  const [shown, setShown] = useState(0)
  const [results, setResults] = useState<Record<string, Result>>({})
  const [open, setOpen] = useState<string | null>(null)
  const [report, setReport] = useState(false)
  const [vin, setVin] = useState('')
  const timer = useRef<number>()

  useEffect(() => () => clearTimeout(timer.current), [])
  const select = (s: string) => {
    clearTimeout(timer.current)
    setSeries(s); setResults({}); setItems([]); setShown(0); setGenerating(true); setReport(false); setOpen(null)
    setVin(`WBA${s}${Math.floor(10000 + Math.random() * 89999)}K${Math.floor(1000 + Math.random() * 8999)}`)
    onAnalyze()
    const list = [...COMMON, ...MODEL_INFO[s].special]
    timer.current = window.setTimeout(() => {
      setItems(list); setGenerating(false)
      let n = 0
      const step = () => { n++; setShown(n); if (n < list.length) timer.current = window.setTimeout(step, 180) }
      step()
      notify('info', `[GenAI4Q] ${MODEL_INFO[s].name} 맞춤 검사 항목 ${list.length}개 자동 생성 완료`)
    }, 1400)
  }
  const done = Object.values(results).filter(r => r.verdict).length
  useEffect(() => { onProgress(done, items.length) }, [done, items.length]) // eslint-disable-line
  const set = (id: string, p: Partial<Result>) => setResults(r => ({ ...r, [id]: { ...(r[id] ?? { verdict: '' as Verdict, note: '' }), ...p } }))
  const fails = items.filter(i => results[i.id]?.verdict === '불합격')
  const holds = items.filter(i => results[i.id]?.verdict === '보류')
  const complete = items.length > 0 && done === items.length
  const tone = (v: Verdict) => v === '합격' ? 'ok' : v === '불합격' ? 'bad' : v === '보류' ? 'warn' : 'blue'

  const summary = () => {
    if (!complete) return `검사 진행률 ${done}/${items.length}. 미완료 항목 ${items.length - done}건이 남아 있습니다.`
    if (fails.length) return `총 ${items.length}개 항목 중 불합격 ${fails.length}건(${fails.map(f => f.title).join(', ')})이 확인되었습니다. 해당 공정 재작업 후 재검사를 권고합니다.${holds.length ? ` 보류 ${holds.length}건은 추가 확인이 필요합니다.` : ''}`
    if (holds.length) return `불합격 항목은 없으나 보류 ${holds.length}건(${holds.map(f => f.title).join(', ')})의 추가 확인 후 출고 여부를 결정하세요.`
    return `전 항목(${items.length}건) 합격입니다. 품질 기준을 충족하여 출고 가능으로 판단됩니다.`
  }
  const finalVerdict = fails.length ? '재작업 필요' : holds.length ? '조건부 – 추가 확인' : '출고 가능'
  const reportText = () => {
    const m = MODEL_INFO[series!]
    return [`BMW iFactory GenAI4Q 최종 검사 보고서`, `=====================================`, `차종: ${m.name} (${m.body})`, `차대번호(가상): ${vin}`, `검사 일시: ${new Date().toLocaleString('ko-KR')}`, `최종 판정: ${finalVerdict}`, ``, `[AI 요약]`, summary(), ``, `[검사 상세]`,
      ...items.map((i, n) => `${n + 1}. [${i.category}] ${i.title} : ${results[i.id]?.verdict || '미검사'}${results[i.id]?.note ? ' / 메모: ' + results[i.id].note : ''}`), ``, `※ 본 보고서는 시뮬레이션 데이터로 생성되었습니다.`].join('\n')
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([reportText()], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = `inspection-report-${series}series.txt`; a.click(); URL.revokeObjectURL(url)
  }
  const fillAll = (v: Verdict) => items.forEach(i => set(i.id, { verdict: v }))

  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-bold text-white">GenAI4Q <span className="text-bmw-sky text-base font-normal">Generative AI for Quality</span></h2><p className="text-sm text-slate-400">차량 모델을 선택하면 생성형 AI가 맞춤 검사 체크리스트를 자동으로 만들어 줍니다.</p></div>
      <Card title="1. 차량 모델 선택">
        <div className="grid grid-cols-8 gap-2">
          {SERIES.map(s => <button key={s} onClick={() => select(s)} className={`py-4 rounded-lg border text-center transition ${series === s ? 'bg-bmw-blue border-bmw-sky text-white' : 'border-bmw-line hover:border-bmw-blue text-slate-300'}`}><div className="text-2xl font-bold">{s}</div><div className="text-[11px]">Series</div></button>)}
        </div>
      </Card>
      {!series && <div className="panel p-10 text-center text-slate-500">위에서 BMW 차량 시리즈를 선택하세요.</div>}
      {generating && <div className="panel p-10 text-center"><div className="text-bmw-sky animate-pulse text-lg">✦ 생성형 AI가 {MODEL_INFO[series!].name} 검사 항목을 생성하는 중...</div><div className="text-xs text-slate-500 mt-2">차종 특성 · 과거 불량 이력 · 품질 기준 문서 분석</div></div>}
      {series && !generating && items.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="col-span-2" title={`2. ${MODEL_INFO[series].name} 검사 체크리스트`} right={<span className="text-xs text-slate-400">완료 {done} / 미완료 {items.length - done}</span>}>
            <div className="h-2 rounded-full bg-white/10 mb-3 overflow-hidden"><div className="h-full bg-bmw-blue transition-all" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} /></div>
            <div className="flex gap-2 mb-3 text-xs"><span className="text-slate-500 pt-1">데모용 일괄 입력:</span>
              <button onClick={() => fillAll('합격')} className="btn !py-1 border-ok/50 text-ok">전체 합격</button>
              <button onClick={() => { fillAll('합격'); if (items[1]) set(items[1].id, { verdict: '불합격', note: '점등 불량 확인' }) }} className="btn !py-1 border-bad/50 text-bad">불합격 1건 포함</button>
              <button onClick={() => setResults({})} className="btn !py-1 border-bmw-line text-slate-400">초기화</button></div>
            <div className="space-y-2">
              {items.slice(0, shown).map(i => { const r = results[i.id]; const v = r?.verdict ?? ''; return (
                <div key={i.id} className={`rounded-lg border p-3 ${v === '불합격' ? 'border-bad/50' : v ? 'border-ok/30' : 'border-bmw-line'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded border flex items-center justify-center text-xs ${v ? 'bg-ok/20 border-ok text-ok' : 'border-slate-600'}`}>{v ? '✓' : ''}</span>
                    <Badge tone="blue">{i.category}</Badge>
                    <button className="flex-1 text-left text-sm font-medium" onClick={() => setOpen(open === i.id ? null : i.id)}>{i.title} <span className="text-slate-500 text-xs">{open === i.id ? '▲' : 'ⓘ 설명'}</span></button>
                    <Badge tone={v ? tone(v) : 'blue'}>{v || '미완료'}</Badge>
                  </div>
                  {open === i.id && <div className="mt-2 ml-8 text-xs text-slate-400 bg-white/5 rounded p-2">✦ AI 설명: {i.desc}</div>}
                  <div className="mt-2 ml-8 flex gap-2 items-center">
                    {(['합격', '불합격', '보류'] as const).map(x => <button key={x} onClick={() => set(i.id, { verdict: x })} className={`text-xs px-2 py-1 rounded border ${v === x ? (x === '합격' ? 'bg-ok/20 border-ok text-ok' : x === '불합격' ? 'bg-bad/20 border-bad text-bad' : 'bg-warn/20 border-warn text-warn') : 'border-bmw-line text-slate-400'}`}>{x}</button>)}
                    <input value={r?.note ?? ''} onChange={e => set(i.id, { note: e.target.value })} placeholder="검사 결과 메모 입력" className="flex-1 bg-black/40 border border-bmw-line rounded px-2 py-1 text-xs outline-none focus:border-bmw-blue" />
                  </div>
                </div>) })}
            </div>
          </Card>
          <div className="space-y-4">
            <Card title="3. AI 검사 결과 요약">
              <div className="text-xs text-slate-500 font-mono mb-2">VIN {vin}</div>
              <div className="flex items-center gap-2 mb-2"><Badge tone={complete ? (fails.length ? 'bad' : holds.length ? 'warn' : 'ok') : 'blue'}>{complete ? finalVerdict : '검사 진행 중'}</Badge></div>
              <p className="text-sm text-slate-300 leading-relaxed">✦ {summary()}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
                <div className="panel p-2"><div className="text-ok text-lg font-mono">{items.filter(i => results[i.id]?.verdict === '합격').length}</div>합격</div>
                <div className="panel p-2"><div className="text-bad text-lg font-mono">{fails.length}</div>불합격</div>
                <div className="panel p-2"><div className="text-warn text-lg font-mono">{holds.length}</div>보류</div>
              </div>
            </Card>
            <button disabled={!complete} onClick={() => { setReport(true); notify(fails.length ? 'warn' : 'info', `[GenAI4Q] ${MODEL_INFO[series].name} 최종 검사 보고서 생성 – ${finalVerdict}`); onAnalyze() }} className={`w-full btn ${complete ? 'bg-bmw-blue border-bmw-sky text-white hover:bg-bmw-light' : 'border-bmw-line text-slate-600 cursor-not-allowed'}`}>
              📄 최종 검사 보고서 생성 {complete ? '' : '(모든 항목 입력 후 활성화)'}</button>
          </div>
        </div>)}
      {report && series && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setReport(false)}>
          <div className="panel w-[760px] max-h-[88vh] overflow-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start"><div><div className="text-bmw-sky text-xs tracking-widest">BMW iFactory GenAI4Q</div><h3 className="text-xl font-bold text-white">최종 검사 보고서</h3></div><Badge tone={fails.length ? 'bad' : holds.length ? 'warn' : 'ok'}>{finalVerdict}</Badge></div>
            <div className="text-sm text-slate-400 mt-2">{MODEL_INFO[series].name} · {vin} · {fmtTime()}</div>
            <p className="text-sm mt-3 p-3 rounded bg-white/5">✦ {summary()}</p>
            <table className="w-full text-sm mt-3"><thead><tr className="text-left text-slate-500"><th className="py-1">분류</th><th>항목</th><th>결과</th><th>메모</th></tr></thead><tbody>
              {items.map(i => <tr key={i.id} className="border-t border-bmw-line"><td className="py-1">{i.category}</td><td>{i.title}</td><td><Badge tone={tone(results[i.id]?.verdict ?? '')}>{results[i.id]?.verdict}</Badge></td><td className="text-xs text-slate-400">{results[i.id]?.note}</td></tr>)}</tbody></table>
            <div className="flex gap-2 justify-end mt-4"><button className="btn border-bmw-line" onClick={() => window.print()}>인쇄</button><button className="btn bg-bmw-blue border-bmw-sky text-white" onClick={download}>TXT 다운로드</button><button className="btn border-bmw-line" onClick={() => setReport(false)}>닫기</button></div>
          </div>
        </div>)}
    </div>
  )
}
