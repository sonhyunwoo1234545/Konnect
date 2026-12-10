import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToday } from './useToday'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 11, 23, 59, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useToday', () => {
  it('starts with the current local date', () => {
    const { result } = renderHook(() => useToday())
    expect(result.current).toBe('2026-12-11')
  })

  it('moves to the next day after midnight', () => {
    const { result } = renderHook(() => useToday())
    act(() => {
      vi.advanceTimersByTime(2 * 60 * 1000)
    })
    expect(result.current).toBe('2026-12-12')
  })

  it('keeps updating on following nights', () => {
    const { result } = renderHook(() => useToday())
    act(() => {
      vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 2 * 60 * 1000)
    })
    expect(result.current).toBe('2026-12-13')
  })

  it('refreshes when the page becomes visible again', () => {
    const { result } = renderHook(() => useToday())
    // The timer may be throttled in a background tab; coming back must still update.
    vi.setSystemTime(new Date(2026, 11, 14, 8))
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(result.current).toBe('2026-12-14')
  })

  it('stops its timer on unmount', () => {
    const { unmount } = renderHook(() => useToday())
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
