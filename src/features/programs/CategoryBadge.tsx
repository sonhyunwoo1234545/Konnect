import { categoryLabel, type CategoryId } from '../../domain/program'
import { cn } from '../../lib/cn'

// Written out in full so Tailwind can find every class name.
const categoryColors: Record<CategoryId, string> = {
  scholarship: 'bg-cat-scholarship-bg text-cat-scholarship',
  job: 'bg-cat-job-bg text-cat-job',
  global: 'bg-cat-global-bg text-cat-global',
  campus: 'bg-cat-campus-bg text-cat-campus',
  academic: 'bg-cat-academic-bg text-cat-academic',
  korean: 'bg-cat-korean-bg text-cat-korean',
}

/** A category label with its own color, so categories are easy to tell apart in a list. */
export default function CategoryBadge({
  category,
  className,
}: {
  category: CategoryId
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs leading-[18px] font-bold whitespace-nowrap',
        categoryColors[category],
        className,
      )}
    >
      {categoryLabel(category)}
    </span>
  )
}
