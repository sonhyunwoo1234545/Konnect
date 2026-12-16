import { Link, useSearchParams } from 'react-router'
import { ChevronLeftIcon } from '../components/icons/ActionIcons'
import { buttonStyles } from '../components/ui/buttonStyles'
import { listPrograms } from '../data/programRepository'
import {
  isMonthKey,
  monthTitle,
  monthWeeks,
  shiftMonth,
  toEvents,
  toMonthKey,
} from '../features/calendar/calendarModel'
import MonthCalendar from '../features/calendar/MonthCalendar'
import CategoryBadge from '../features/programs/CategoryBadge'
import { formatDate, getDeadlineInfo } from '../features/programs/deadline'
import { cn } from '../lib/cn'
import { parseDateKey } from '../lib/date'
import { useToday } from '../lib/useToday'
import { useBookmarks } from '../stores/bookmarkStore'

const iconButton =
  'inline-flex size-8 items-center justify-center rounded-full text-gray-700 not-disabled:hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400'

export default function CalendarPage() {
  const today = useToday()
  const bookmarks = useBookmarks()
  const [params, setParams] = useSearchParams()
  const monthParam = params.get('month')
  const month = isMonthKey(monthParam)
    ? monthParam
    : toMonthKey(parseDateKey(today))
  const listView = params.get('view') === 'list'
  const previousMonth = shiftMonth(month, -1)
  const nextMonth = shiftMonth(month, 1)

  function update(next: { month?: string; list?: boolean }) {
    const nextParams = new URLSearchParams()
    nextParams.set('month', next.month ?? month)
    if (next.list ?? listView) nextParams.set('view', 'list')
    setParams(nextParams, { replace: true })
  }

  const saved = listPrograms().filter((program) =>
    bookmarks.includes(program.id),
  )
  const events = toEvents(saved)
  const rollingCount = saved.length - events.length
  // Programs whose application period touches any day shown on the grid (including the days of
  // the neighbouring months in the first and last week), plus rolling ones. Bars hidden behind
  // "+N" are therefore always in the list.
  const weeks = monthWeeks(month)
  const shownStart = weeks[0][0]
  const shownEnd = weeks[weeks.length - 1][6]
  const listed = saved
    .filter(
      (program) =>
        program.deadline === null ||
        (program.applyStart <= shownEnd && program.deadline >= shownStart),
    )
    .sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))

  return (
    <section>
      <h1 className="text-[22px] font-extrabold">달력</h1>
      <p className="mt-1 text-sm text-gray-700">
        찜한 공고의 신청 기간을 한눈에 확인하세요.
      </p>

      {saved.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-gray-200 px-5 py-10 text-center">
          <p className="font-semibold text-gray-900">아직 찜한 공고가 없어요</p>
          <p className="mt-1 text-sm text-gray-700">
            공고의 별을 누르면 신청 기간이 달력에 표시돼요.
          </p>
          <Link to="/" className={cn(buttonStyles(), 'mt-4')}>
            공고 둘러보기
          </Link>
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-gray-200 px-2 pt-3 pb-2 lg:shadow-[0_6px_24px_rgba(25,31,40,0.06)]">
          <div className="flex items-center justify-between px-2 pb-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="이전 달"
                disabled={!isMonthKey(previousMonth)}
                onClick={() => update({ month: previousMonth })}
                className={iconButton}
              >
                <ChevronLeftIcon width={18} height={18} />
              </button>
              <h2 className="text-lg font-extrabold" aria-live="polite">
                {monthTitle(month)}
              </h2>
              <button
                type="button"
                aria-label="다음 달"
                disabled={!isMonthKey(nextMonth)}
                onClick={() => update({ month: nextMonth })}
                className={iconButton}
              >
                <ChevronLeftIcon
                  width={18}
                  height={18}
                  className="rotate-180"
                />
              </button>
            </div>
            <button
              type="button"
              aria-pressed={listView}
              onClick={() => update({ list: !listView })}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm',
                listView
                  ? 'bg-accent-weak font-bold text-accent'
                  : 'font-medium text-gray-700 hover:bg-gray-100',
              )}
            >
              목록으로 보기
            </button>
          </div>

          {listView ? (
            listed.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-gray-700">
                이 달력에 보이는 기간에 신청 기간이 걸친 찜한 공고가 없어요.
              </p>
            ) : (
              <ul className="divide-y divide-gray-200 border-t border-gray-200">
                {listed.map((program) => {
                  const deadline = getDeadlineInfo(program.deadline, today)
                  return (
                    <li key={program.id}>
                      <Link
                        to={`/programs/${program.id}`}
                        className="flex items-center gap-3 px-3 py-3 hover:bg-gray-100"
                      >
                        <div className="min-w-0 flex-1">
                          <CategoryBadge category={program.category} />
                          <p className="mt-1 truncate font-semibold text-gray-900">
                            {program.title}
                          </p>
                          <p className="text-sm text-gray-500">
                            {program.deadline
                              ? `${formatDate(program.applyStart)} ~ ${formatDate(program.deadline)}`
                              : '상시 모집'}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'shrink-0 text-sm font-extrabold',
                            deadline.state === 'today' ||
                              deadline.state === 'soon'
                              ? 'text-urgent'
                              : 'text-gray-500',
                          )}
                        >
                          {deadline.label}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )
          ) : (
            <MonthCalendar month={month} today={today} events={events} />
          )}
        </div>
      )}

      {saved.length > 0 && rollingCount > 0 && !listView && (
        <p className="mt-3 text-sm text-gray-700">
          마감일이 없는 상시 모집 공고 {rollingCount}개는 목록으로 보기에서
          확인할 수 있어요.
        </p>
      )}
    </section>
  )
}
