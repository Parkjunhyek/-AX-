// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import App from '../App'
class RO { observe() {} unobserve() {} disconnect() {} }
;(globalThis as any).ResizeObserver = RO
describe('simulator', () => {
  it('flows', async () => {
    vi.useFakeTimers()
    render(<App />)
    expect(screen.getAllByText('BMW iFactory AX Simulator').length).toBeGreaterThan(0)
    fireEvent.click(screen.getAllByText('AIQX')[0])
    fireEvent.click(screen.getByText(/불량 발생/))
    expect(screen.getAllByText(/불량 감지/).length).toBeGreaterThan(0)
    fireEvent.click(screen.getAllByText('예지보전')[0])
    fireEvent.click(screen.getByText(/이상 발생/))
    expect(screen.getAllByText(/정비 알림/).length).toBeGreaterThan(0)
    await act(async () => { vi.advanceTimersByTime(3000) })
    fireEvent.click(screen.getAllByText('GenAI4Q')[0])
    fireEvent.click(screen.getByText('7'))
    await act(async () => { vi.advanceTimersByTime(4000) })
    expect(screen.getByText(/에어 서스펜션/)).toBeTruthy()
    fireEvent.click(screen.getByText('전체 합격'))
    fireEvent.click(screen.getByText(/최종 검사 보고서 생성/))
    expect(screen.getByText('최종 검사 보고서')).toBeTruthy()
    expect(screen.getAllByText('출고 가능').length).toBeGreaterThan(0)
  })
})
