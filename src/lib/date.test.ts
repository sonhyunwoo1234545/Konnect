import { describe, expect, it } from 'vitest'
import { addDays, diffDays, parseDateKey, toDateKey } from './date'

describe('date helpers', () => {
  it('formats a local date with zero padding', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('parses a key back to the same local day', () => {
    expect(toDateKey(parseDateKey('2026-12-31'))).toBe('2026-12-31')
  })

  it('adds days across month and year ends', () => {
    expect(toDateKey(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02')
    expect(toDateKey(addDays(new Date(2026, 2, 1), -1))).toBe('2026-02-28')
  })

  it('counts whole days in both directions', () => {
    expect(diffDays('2026-12-11', '2026-12-11')).toBe(0)
    expect(diffDays('2026-12-11', '2026-12-25')).toBe(14)
    expect(diffDays('2026-12-11', '2026-12-01')).toBe(-10)
  })

  it('is not thrown off by a daylight saving change', () => {
    // A 23-hour or 25-hour day must still count as one day.
    expect(diffDays('2026-03-07', '2026-03-09')).toBe(2)
    expect(diffDays('2026-10-31', '2026-11-02')).toBe(2)
  })
})
