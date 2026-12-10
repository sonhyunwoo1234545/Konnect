import { describe, expect, it } from 'vitest'
import { formatDate, getDeadlineInfo } from './deadline'

const TODAY = '2026-12-11'

describe('getDeadlineInfo', () => {
  it.each([
    [null, 'rolling', '상시 모집', null],
    ['2026-12-10', 'closed', '마감', -1],
    ['2026-12-11', 'today', '오늘 마감', 0],
    ['2026-12-12', 'soon', 'D-1', 1],
    ['2026-12-18', 'soon', 'D-7', 7],
    ['2026-12-19', 'open', 'D-8', 8],
  ] as const)('%s → %s', (deadline, state, label, daysLeft) => {
    expect(getDeadlineInfo(deadline, TODAY)).toEqual({ state, label, daysLeft })
  })
})

describe('formatDate', () => {
  it('shows month, day and weekday', () => {
    expect(formatDate('2026-12-16')).toBe('12월 16일(수)')
    expect(formatDate('2027-01-03')).toBe('1월 3일(일)')
  })
})
