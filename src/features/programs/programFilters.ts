import {
  CATEGORIES,
  categoryLabel,
  type CategoryId,
  type Program,
} from '../../domain/program'
import { getDeadlineInfo } from './deadline'

export const SORTS = [
  { id: 'deadline', label: '마감순' },
  { id: 'latest', label: '최신순' },
] as const

export type SortId = (typeof SORTS)[number]['id']

/** Which programs to show: all, only 지원 가능, or only bookmarked ones. */
export const VIEWS = [
  { id: 'all', label: '전체' },
  { id: 'eligible', label: '지원 가능' },
  { id: 'saved', label: '찜' },
] as const

export type ViewId = (typeof VIEWS)[number]['id']

export type ProgramQuery = {
  category: CategoryId | null
  search: string
  sort: SortId
  /** Applied by the screen, which knows the profile and the bookmarks. */
  view: ViewId
}

export const DEFAULT_QUERY: ProgramQuery = {
  category: null,
  search: '',
  sort: 'deadline',
  view: 'all',
}

export function isCategoryId(value: string | null): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value)
}

export function isSortId(value: string | null): value is SortId {
  return SORTS.some((sort) => sort.id === value)
}

export function isViewId(value: string | null): value is ViewId {
  return VIEWS.some((view) => view.id === value)
}

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '')

/** Matches the title, organizer, summary and category name, ignoring spaces and case. */
export function matchesSearch(program: Program, search: string) {
  const needle = normalize(search)
  if (!needle) return true
  return [
    program.title,
    program.organizer,
    program.summary,
    categoryLabel(program.category),
  ].some((text) => normalize(text).includes(needle))
}

/**
 * Open programs first. Within "마감 임박순": earliest deadline first, then rolling ones.
 * Closed programs always go last, most recently closed first.
 */
function compare(a: Program, b: Program, sort: SortId, today: string) {
  const infoA = getDeadlineInfo(a.deadline, today)
  const infoB = getDeadlineInfo(b.deadline, today)
  const closedA = infoA.state === 'closed'
  const closedB = infoB.state === 'closed'
  if (closedA !== closedB) return closedA ? 1 : -1
  if (closedA && closedB) return (infoB.daysLeft ?? 0) - (infoA.daysLeft ?? 0)

  if (sort === 'latest') {
    return b.applyStart.localeCompare(a.applyStart) || a.id.localeCompare(b.id)
  }
  const daysA = infoA.daysLeft ?? Infinity
  const daysB = infoB.daysLeft ?? Infinity
  if (daysA !== daysB) return daysA - daysB
  return a.title.localeCompare(b.title, 'ko')
}

export function queryPrograms(
  programs: readonly Program[],
  query: ProgramQuery,
  today: string,
) {
  return programs
    .filter(
      (program) =>
        (query.category === null || program.category === query.category) &&
        matchesSearch(program, query.search),
    )
    .sort((a, b) => compare(a, b, query.sort, today))
}
