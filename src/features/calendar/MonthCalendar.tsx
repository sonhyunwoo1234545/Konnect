import { Link } from 'react-router'
import type { CategoryId } from '../../domain/program'
import { cn } from '../../lib/cn'
import { formatDate } from '../programs/deadline'
import {
  layoutWeek,
  monthWeeks,
  type CalendarEvent,
  type MonthKey,
} from './calendarModel'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
/** Lanes shown per week; more bars are summarised as "+N" in the row below them. */
const MAX_LANES = 3

// Written out in full so Tailwind can find every class name.
const barColors: Record<CategoryId, string> = {
  scholarship: 'bg-cat-scholarship-bg text-cat-scholarship',
  job: 'bg-cat-job-bg text-cat-job',
  global: 'bg-cat-global-bg text-cat-global',
  campus: 'bg-cat-campus-bg text-cat-campus',
  academic: 'bg-cat-academic-bg text-cat-academic',
  korean: 'bg-cat-korean-bg text-cat-korean',
}

type MonthCalendarProps = {
  month: MonthKey
  today: string
  events: CalendarEvent[]
}

/**
 * Month grid with each event drawn as a bar from its start to its end date. Bars are links to the
 * program; their names include the period, so the dates are not conveyed by position alone.
 */
export default function MonthCalendar({
  month,
  today,
  events,
}: MonthCalendarProps) {
  return (
    <div>
      <div className="grid grid-cols-7 text-center text-sm" aria-hidden="true">
        {WEEKDAYS.map((day, index) => (
          <span
            key={day}
            className={cn(
              'pt-1 pb-2',
              index === 0 ? 'text-urgent' : 'text-gray-500',
            )}
          >
            {day}
          </span>
        ))}
      </div>

      {monthWeeks(month).map((week) => {
        const segments = layoutWeek(week, events)
        const shown = segments.filter((segment) => segment.lane < MAX_LANES)
        const hidden = segments.length - shown.length
        return (
          <div
            key={week[0]}
            className="relative grid min-h-[124px] grid-cols-7 border-t border-gray-200"
          >
            {week.map((day, index) => {
              const inMonth = day.startsWith(month)
              const isToday = day === today
              return (
                <div
                  key={day}
                  className={cn(
                    'flex justify-center pt-1',
                    index > 0 && 'border-l border-gray-200',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-7 items-center justify-center rounded-full text-base font-medium',
                      isToday
                        ? 'bg-accent text-white'
                        : index === 0
                          ? 'text-urgent'
                          : 'text-gray-900',
                      !inMonth && !isToday && 'opacity-40',
                    )}
                  >
                    {Number(day.slice(8))}
                    {isToday && <span className="sr-only">(오늘)</span>}
                  </span>
                </div>
              )
            })}

            <ul className="pointer-events-none absolute inset-x-0 top-[34px] grid auto-rows-[20px] grid-cols-7 gap-y-0.5">
              {shown.map((segment) => (
                <li
                  key={segment.event.id}
                  style={{
                    gridColumn: `${segment.startCol + 1} / span ${segment.span}`,
                    gridRow: segment.lane + 1,
                  }}
                  className="pointer-events-auto min-w-0 px-px"
                >
                  <Link
                    to={`/programs/${segment.event.id}`}
                    aria-label={`${segment.event.title}, ${formatDate(segment.event.start)}부터 ${formatDate(segment.event.end)}까지`}
                    className={cn(
                      'block h-full truncate px-1 text-xs leading-5 font-medium',
                      barColors[segment.event.category],
                      !segment.continuesBefore && 'rounded-l',
                      !segment.continuesAfter && 'rounded-r',
                    )}
                  >
                    {segment.event.title}
                  </Link>
                </li>
              ))}
            </ul>
            {hidden > 0 && (
              <p className="absolute top-[102px] right-1 text-xs leading-5 font-bold text-gray-700">
                +{hidden}
                <span className="sr-only">
                  개 더 있음, 목록으로 보기에서 확인
                </span>
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
