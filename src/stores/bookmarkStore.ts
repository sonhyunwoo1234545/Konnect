import { createLocalStore } from '../lib/localStore'

const NO_BOOKMARKS: readonly string[] = []

/** A list of program ids, without duplicates or non-string values. */
export function parseBookmarks(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) return NO_BOOKMARKS
  return [...new Set(raw.filter((id): id is string => typeof id === 'string'))]
}

export const bookmarkStore = createLocalStore(
  'kookminet:bookmarks',
  parseBookmarks,
  NO_BOOKMARKS,
)

export function useBookmarks() {
  return bookmarkStore.useValue()
}

export function isBookmarked(ids: readonly string[], id: string) {
  return ids.includes(id)
}

/** Adds the id if missing, removes it otherwise. Returns whether it is now bookmarked. */
export function toggleBookmark(id: string) {
  const ids = bookmarkStore.read()
  const next = ids.includes(id)
    ? ids.filter((value) => value !== id)
    : [...ids, id]
  bookmarkStore.write(next)
  return next.includes(id)
}
