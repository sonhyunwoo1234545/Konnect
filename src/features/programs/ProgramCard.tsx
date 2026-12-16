import { Link } from 'react-router'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import type { Program } from '../../domain/program'
import { cn } from '../../lib/cn'
import BookmarkButton from './BookmarkButton'
import CategoryBadge from './CategoryBadge'
import { formatDate, getDeadlineInfo, type DeadlineState } from './deadline'

const deadlineTone: Record<DeadlineState, string> = {
  today: 'text-urgent',
  soon: 'text-urgent',
  open: 'text-gray-500',
  rolling: 'text-gray-500',
  closed: 'text-gray-500',
}

type ProgramCardProps = {
  program: Program
  today: string
  /** Extra badges, such as the eligibility result. */
  badges?: { label: string; tone: BadgeTone }[]
}

/**
 * Compact card for a two-column grid. The whole card opens the detail page (the title link is
 * stretched over it); the star button sits above that link so both stay clickable.
 */
export default function ProgramCard({
  program,
  today,
  badges = [],
}: ProgramCardProps) {
  const deadline = getDeadlineInfo(program.deadline, today)

  return (
    <article className="relative flex w-full flex-col rounded-[14px] border border-gray-200 bg-white p-3.5 transition-shadow focus-within:shadow-md hover:shadow-md">
      <BookmarkButton
        programId={program.id}
        programTitle={program.title}
        className="absolute top-1 right-1 z-10"
      />

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-9">
        <CategoryBadge category={program.category} />
        <span
          className={cn(
            'text-[13px] font-extrabold',
            deadlineTone[deadline.state],
          )}
        >
          {deadline.label}
        </span>
      </div>

      <h2 className="mt-2 line-clamp-2 text-[15px] leading-[21px] font-bold text-gray-900">
        <Link
          to={`/programs/${program.id}`}
          className="after:absolute after:inset-0 after:rounded-[14px] after:content-['']"
        >
          {program.title}
        </Link>
      </h2>
      <p className="mt-1 line-clamp-2 text-[13px] text-gray-500">
        {program.summary}
      </p>

      {badges.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {badges.map((badge) => (
            <Badge key={badge.label} tone={badge.tone}>
              {badge.label}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-auto pt-3">
        <p className="border-t border-gray-200 pt-2.5 text-xs text-gray-500">
          {program.organizer}
          {program.deadline && ` · ${formatDate(program.deadline)} 마감`}
        </p>
      </div>
    </article>
  )
}
