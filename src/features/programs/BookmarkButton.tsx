import { StarIcon } from '../../components/icons/ActionIcons'
import { cn } from '../../lib/cn'
import { toggleBookmark, useBookmarks } from '../../stores/bookmarkStore'

type BookmarkButtonProps = {
  programId: string
  programTitle: string
  className?: string
}

/**
 * Star button that bookmarks a program. Its name says which program it is for.
 * A saved star is yellow with a darker outline so it stays visible on white.
 */
export default function BookmarkButton({
  programId,
  programTitle,
  className,
}: BookmarkButtonProps) {
  const bookmarks = useBookmarks()
  const saved = bookmarks.includes(programId)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`${programTitle} 찜하기`}
      onClick={() => toggleBookmark(programId)}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-xl transition-colors hover:bg-gray-100',
        saved ? 'text-brand-yellow' : 'text-gray-400',
        className,
      )}
    >
      <StarIcon
        filled={saved}
        width={22}
        height={22}
        className={saved ? 'stroke-brand-yellow-strong' : undefined}
      />
    </button>
  )
}
