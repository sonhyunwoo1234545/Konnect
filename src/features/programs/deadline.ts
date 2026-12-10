import { diffDays, parseDateKey } from '../../lib/date'

export type DeadlineState = 'open' | 'soon' | 'today' | 'closed' | 'rolling'

export type DeadlineInfo = {
  state: DeadlineState
  /** Short label for a badge, e.g. "D-3", "오늘 마감". */
  label: string
  /** Days left; `null` for rolling deadlines. Negative once closed. */
  daysLeft: number | null
}

/** Within this many days a deadline is highlighted. */
export const SOON_DAYS = 7

export function getDeadlineInfo(
  deadline: string | null,
  today: string,
): DeadlineInfo {
  if (deadline === null) {
    return { state: 'rolling', label: '상시 모집', daysLeft: null }
  }
  const daysLeft = diffDays(today, deadline)
  if (daysLeft < 0) return { state: 'closed', label: '마감', daysLeft }
  if (daysLeft === 0) return { state: 'today', label: '오늘 마감', daysLeft }
  return {
    state: daysLeft <= SOON_DAYS ? 'soon' : 'open',
    label: `D-${daysLeft}`,
    daysLeft,
  }
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

/** "12월 16일(수)" */
export function formatDate(key: string) {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}월 ${date.getDate()}일(${WEEKDAYS[date.getDay()]})`
}
