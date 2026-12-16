import { describe, expect, it } from 'vitest'
import type { Program } from '../../domain/program'
import {
  isMonthKey,
  layoutWeek,
  monthTitle,
  monthWeeks,
  shiftMonth,
  toEvents,
  type CalendarEvent,
} from './calendarModel'

const event = (id: string, start: string, end: string): CalendarEvent => ({
  id,
  title: id,
  category: 'scholarship',
  start,
  end,
})

// The week of 2026-12-06 (Sun) to 2026-12-12 (Sat).
const WEEK = [
  '2026-12-06',
  '2026-12-07',
  '2026-12-08',
  '2026-12-09',
  '2026-12-10',
  '2026-12-11',
  '2026-12-12',
]

describe('month helpers', () => {
  it('covers December 2026 with five Sunday-first weeks', () => {
    const weeks = monthWeeks('2026-12')
    expect(weeks).toHaveLength(5)
    expect(weeks[0][0]).toBe('2026-11-29')
    expect(weeks.at(-1)!.at(-1)).toBe('2027-01-02')
  })

  it('uses six weeks when the month needs them', () => {
    // May 2027 starts on a Saturday and has 31 days.
    expect(monthWeeks('2027-05')).toHaveLength(6)
  })

  it('starts with the 1st when the month begins on a Sunday', () => {
    expect(monthWeeks('2026-11')[0][0]).toBe('2026-11-01')
  })

  it('moves between months across years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(monthTitle('2027-01')).toBe('2027년 1월')
  })

  it('accepts only valid month keys', () => {
    expect(isMonthKey('2026-12')).toBe(true)
    expect(isMonthKey('2026-13')).toBe(false)
    expect(isMonthKey('2026-1')).toBe(false)
    expect(isMonthKey(null)).toBe(false)
  })

  it('rejects years outside the supported range', () => {
    expect(isMonthKey('1970-01')).toBe(true)
    expect(isMonthKey('2100-12')).toBe(true)
    expect(isMonthKey('1969-12')).toBe(false)
    expect(isMonthKey('9999-12')).toBe(false)
    expect(isMonthKey('0050-01')).toBe(false)
  })

  it('builds the edge months of the range without running away', () => {
    expect(monthWeeks('2100-12').length).toBeLessThanOrEqual(6)
    expect(monthWeeks('2100-12').at(-1)!.at(-1)! >= '2100-12-31').toBe(true)
    expect(monthWeeks('1970-01')[0]).toContain('1970-01-01')
  })
})

describe('toEvents', () => {
  it('keeps programs with a deadline and drops rolling ones', () => {
    const base: Omit<Program, 'id' | 'title' | 'applyStart' | 'deadline'> = {
      organizer: '',
      category: 'job',
      summary: '',
      description: '',
      requirements: [],
      otherRequirements: [],
    }
    const programs: Program[] = [
      {
        ...base,
        id: 'a',
        title: 'A',
        applyStart: '2026-12-01',
        deadline: '2026-12-09',
      },
      {
        ...base,
        id: 'b',
        title: 'B',
        applyStart: '2026-12-02',
        deadline: null,
      },
    ]
    expect(toEvents(programs)).toEqual([
      {
        id: 'a',
        title: 'A',
        category: 'job',
        start: '2026-12-01',
        end: '2026-12-09',
      },
    ])
  })
})

describe('layoutWeek', () => {
  it('clips bars to the week and marks where they continue', () => {
    const [segment] = layoutWeek(WEEK, [event('a', '2026-12-01', '2026-12-08')])
    expect(segment).toMatchObject({
      startCol: 0,
      span: 3,
      lane: 0,
      continuesBefore: true,
      continuesAfter: false,
    })
  })

  it('handles one-day events and events running past the week', () => {
    const segments = layoutWeek(WEEK, [
      event('one', '2026-12-09', '2026-12-09'),
      event('long', '2026-12-11', '2026-12-20'),
    ])
    expect(segments.map((s) => [s.event.id, s.startCol, s.span])).toEqual([
      ['one', 3, 1],
      ['long', 5, 2],
    ])
    expect(segments[1].continuesAfter).toBe(true)
  })

  it('stacks overlapping bars and reuses a lane once it is free', () => {
    const segments = layoutWeek(WEEK, [
      event('a', '2026-12-06', '2026-12-08'),
      event('b', '2026-12-07', '2026-12-10'),
      event('c', '2026-12-09', '2026-12-12'),
    ])
    const lanes = Object.fromEntries(segments.map((s) => [s.event.id, s.lane]))
    expect(lanes).toEqual({ a: 0, b: 1, c: 0 })
  })

  it('puts the longer bar first when two start the same day', () => {
    const segments = layoutWeek(WEEK, [
      event('short', '2026-12-07', '2026-12-07'),
      event('long', '2026-12-07', '2026-12-11'),
    ])
    expect(segments.map((s) => s.event.id)).toEqual(['long', 'short'])
    expect(segments.map((s) => s.lane)).toEqual([0, 1])
  })

  it('ignores events outside the week', () => {
    expect(
      layoutWeek(WEEK, [
        event('before', '2026-11-01', '2026-12-05'),
        event('after', '2026-12-13', '2026-12-20'),
      ]),
    ).toEqual([])
  })
})
