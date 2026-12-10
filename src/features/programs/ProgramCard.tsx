import { Link } from 'react-router'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import { categoryLabel, type Program } from '../../domain/program'
import { cn } from '../../lib/cn'
import BookmarkButton from './BookmarkButton'
import { formatDate, getDeadlineInfo, type DeadlineState } from './deadline'

const deadlineTone: Record<DeadlineState, string> = {
  today: 'text-urgent',
  soon: 'text-urgent',
  open: 'text-brand-navy',
  rolling: 'text-gray-700',
  closed: 'text-gray-500',
}

type ProgramCardProps = {
  program: Program
  today: string
  /** Extra badges, such as the eligibility result. */
  badges?: { label: string; tone: BadgeTone }[]
}

/**
 * The whole card opens the detail page (the title link is stretched over it);
 * the bookmark button sits above that link so both stay clickable.
 */
export default function ProgramCard({
  program,
  today,
  badges = [],
}: ProgramCardProps) {
  const deadline = getDeadlineInfo(program.deadline, today)
  const closed = deadline.state === 'closed'

  return (
    <article
      className={cn(
        'relative flex flex-col rounded-2xl border border-gray-200 bg-white p-4 transition-shadow focus-within:shadow-md hover:shadow-md md:p-5',
        closed && 'opacity-70',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="brand">{categoryLabel(program.category)}</Badge>
          {badges.map((badge) => (
            <Badge key={badge.label} tone={badge.tone}>
              {badge.label}
            </Badge>
          ))}
        </div>
        <BookmarkButton
          programId={program.id}
          programTitle={program.title}
          className="relative z-10 -mt-2 -mr-2 shrink-0"
        />
      </div>

      <h2 className="mt-2 text-base leading-snug font-semibold text-gray-900 md:text-lg">
        <Link
          to={`/programs/${program.id}`}
          className="after:absolute after:inset-0 after:rounded-2xl after:content-['']"
        >
          {program.title}
        </Link>
      </h2>
      <p className="mt-1 text-sm text-gray-700">{program.organizer}</p>
      <p className="mt-2 line-clamp-2 text-sm text-gray-700">
        {program.summary}
      </p>

      <p className="mt-auto flex items-center gap-2 pt-4 text-sm">
        <span className={cn('font-semibold', deadlineTone[deadline.state])}>
          {deadline.label}
        </span>
        {program.deadline && (
          <span className="text-gray-500">
            {formatDate(program.deadline)} 마감
          </span>
        )}
      </p>
    </article>
  )
}
