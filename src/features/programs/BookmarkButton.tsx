import { BookmarkIcon } from '../../components/icons/ActionIcons'
import { cn } from '../../lib/cn'
import { toggleBookmark, useBookmarks } from '../../stores/bookmarkStore'

type BookmarkButtonProps = {
  programId: string
  programTitle: string
  className?: string
}

/** Icon button that bookmarks a program. Its name says which program it is for. */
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
        'inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-gray-100',
        saved ? 'text-brand-navy' : 'text-gray-400',
        className,
      )}
    >
      <BookmarkIcon filled={saved} />
    </button>
  )
}
