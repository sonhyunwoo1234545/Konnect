import type { CategoryId, Program } from '../../domain/program'
import { addDays, diffDays, parseDateKey, toDateKey } from '../../lib/date'

/** A program shown on the calendar: from the day applications open to the deadline. */
export type CalendarEvent = {
  id: string
  title: string
  category: CategoryId
  start: string
  end: string
}

/** One bar inside a week row. Columns are 0 (Sunday) to 6 (Saturday). */
export type WeekSegment = {
  event: CalendarEvent
  startCol: number
  span: number
  lane: number
  /** The bar continues from the previous week / into the next week. */
  continuesBefore: boolean
  continuesAfter: boolean
}

/** `YYYY-MM` */
export type MonthKey = string

export const toMonthKey = (date: Date): MonthKey => toDateKey(date).slice(0, 7)

/** Years the calendar accepts from the URL; outside this, dates are meaningless for the app. */
export const MIN_YEAR = 1970
export const MAX_YEAR = 2100

export function isMonthKey(value: string | null): value is MonthKey {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return false
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5))
  return year >= MIN_YEAR && year <= MAX_YEAR && month >= 1 && month <= 12
}

export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const [year, index] = month.split('-').map(Number)
  return toMonthKey(new Date(year, index - 1 + by, 1))
}

export function monthTitle(month: MonthKey) {
  const [year, index] = month.split('-').map(Number)
  return `${year}년 ${index}월`
}

/** Weeks (Sunday first) that cover the whole month, as date keys. */
export function monthWeeks(month: MonthKey): string[][] {
  const first = parseDateKey(`${month}-01`)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
  const weeks: string[][] = []
  // Compare dates, not strings, and never build more than the six weeks a month can span.
  for (
    let cursor = addDays(first, -first.getDay());
    cursor <= last && weeks.length < 6;
    cursor = addDays(cursor, 7)
  ) {
    weeks.push(
      Array.from({ length: 7 }, (_, day) => toDateKey(addDays(cursor, day))),
    )
  }
  return weeks
}

/** Programs with a deadline become events; rolling ones have no end and stay off the grid. */
export function toEvents(programs: readonly Program[]): CalendarEvent[] {
  return programs
    .filter((program) => program.deadline !== null)
    .map((program) => ({
      id: program.id,
      title: program.title,
      category: program.category,
      start: program.applyStart,
      end: program.deadline as string,
    }))
}

/**
 * Places the events that overlap a week into lanes so bars never overlap. Longer and earlier bars
 * get the upper lanes, which keeps a bar in the same lane across days of the week.
 */
export function layoutWeek(
  week: string[],
  events: readonly CalendarEvent[],
): WeekSegment[] {
  const first = week[0]
  const last = week[6]
  const overlapping = events
    .filter((event) => event.start <= last && event.end >= first)
    .sort(
      (a, b) =>
        a.start.localeCompare(b.start) ||
        diffDays(b.start, b.end) - diffDays(a.start, a.end) ||
        a.id.localeCompare(b.id),
    )

  const laneEnds: number[] = []
  return overlapping.map((event) => {
    const startCol = Math.max(0, diffDays(first, event.start))
    const endCol = Math.min(6, diffDays(first, event.end))
    let lane = laneEnds.findIndex((end) => end < startCol)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = endCol
    return {
      event,
      startCol,
      span: endCol - startCol + 1,
      lane,
      continuesBefore: event.start < first,
      continuesAfter: event.end > last,
    }
  })
}
