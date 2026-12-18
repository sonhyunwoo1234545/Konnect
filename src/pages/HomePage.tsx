import { useState } from 'react'
import {
  Link,
  useLocation,
  useNavigationType,
  useSearchParams,
} from 'react-router'
import { SearchIcon, StarIcon } from '../components/icons/ActionIcons'
import { buttonStyles } from '../components/ui/buttonStyles'
import Chip from '../components/ui/Chip'
import { listPrograms } from '../data/programRepository'
import { CATEGORIES, type CategoryId, type Program } from '../domain/program'
import {
  ELIGIBILITY_META,
  evaluateEligibility,
  type Eligibility,
} from '../features/eligibility/eligibility'
import ProgramCard from '../features/programs/ProgramCard'
import {
  DEFAULT_QUERY,
  isCategoryId,
  isSortId,
  isViewId,
  queryPrograms,
  SORTS,
  VIEWS,
  type ProgramQuery,
  type SortId,
  type ViewId,
} from '../features/programs/programFilters'
import { cn } from '../lib/cn'
import { useToday } from '../lib/useToday'
import { useBookmarks } from '../stores/bookmarkStore'
import { hasAnyProfileField, useProfile } from '../stores/profileStore'

/**
 * Filters live in the URL (`?view=&category=&q=&sort=`) so they survive going back from a
 * detail page.
 */
function useProgramQuery() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category')
  const sort = params.get('sort')
  const view = params.get('view')
  const query: ProgramQuery = {
    category: isCategoryId(category) ? category : DEFAULT_QUERY.category,
    search: params.get('q') ?? DEFAULT_QUERY.search,
    sort: isSortId(sort) ? sort : DEFAULT_QUERY.sort,
    view: isViewId(view) ? view : DEFAULT_QUERY.view,
  }

  function update(next: Partial<ProgramQuery>) {
    const merged = { ...query, ...next }
    const nextParams = new URLSearchParams()
    if (merged.view !== DEFAULT_QUERY.view) nextParams.set('view', merged.view)
    if (merged.category) nextParams.set('category', merged.category)
    if (merged.search) nextParams.set('q', merged.search)
    if (merged.sort !== DEFAULT_QUERY.sort) nextParams.set('sort', merged.sort)
    // Marked so the page can tell its own URL updates from navigation (menu, back button).
    setParams(nextParams, { replace: true, state: { fromFilters: true } })
  }

  return [query, update] as const
}

type Row = { program: Program; eligibility: Eligibility }

export default function HomePage() {
  const [query, updateUrl] = useProgramQuery()
  const location = useLocation()
  const navigationType = useNavigationType()
  // The box keeps its own text: the URL is updated in a transition, and reading the box's value
  // back from it lags behind typing, which breaks Korean (IME) composition ("인턴" → "ㅇ이인…").
  // The text follows the URL only after navigation that this page did not start, such as the
  // home menu or the back button.
  const [searchText, setSearchText] = useState(query.search)
  const [seenLocationKey, setSeenLocationKey] = useState(location.key)
  if (location.key !== seenLocationKey) {
    setSeenLocationKey(location.key)
    // Only this page's own URL replacements are skipped. Back/forward ("POP") always follows the
    // URL, even when it returns to an entry this page once replaced.
    const ownUpdate =
      navigationType === 'REPLACE' &&
      (location.state as { fromFilters?: boolean } | null)?.fromFilters === true
    if (!ownUpdate && query.search !== searchText) setSearchText(query.search)
  }
  // Other filters are merged with the box's text, which may be ahead of the URL while typing.
  const update = (next: Partial<ProgramQuery>) =>
    updateUrl({ search: searchText, ...next })
  const today = useToday()
  const profile = useProfile()
  const bookmarks = useBookmarks()
  const hasProfile = hasAnyProfileField(profile)

  const inView = (row: Row, view: ViewId) =>
    view === 'all' ||
    (view === 'eligible' &&
      hasProfile &&
      row.eligibility.status === 'eligible') ||
    (view === 'saved' && bookmarks.includes(row.program.id))

  // Search and sort apply everywhere; the view and the category narrow the list further.
  const searched: Row[] = queryPrograms(
    listPrograms(),
    { ...query, search: searchText, category: null },
    today,
  ).map((program) => ({
    program,
    eligibility: evaluateEligibility(program, profile),
  }))
  const viewCount = (view: ViewId) =>
    searched.filter(
      (row) =>
        inView(row, view) &&
        (query.category === null || row.program.category === query.category),
    ).length
  const inCurrentView = searched.filter((row) => inView(row, query.view))
  const categoryCount = (category: CategoryId) =>
    inCurrentView.filter((row) => row.program.category === category).length
  const rows = inCurrentView.filter(
    (row) => query.category === null || row.program.category === query.category,
  )

  const resetFilters = () => {
    setSearchText('')
    update({ category: null, search: '' })
  }

  return (
    <section>
      <h1 className="sr-only">공고 모아보기</h1>

      {!hasProfile && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-accent-weak px-4 py-3.5">
          <p className="text-sm text-gray-900">
            <strong className="block font-bold">
              내 조건으로 지원 가능한 공고를 찾아보세요
            </strong>
            <span className="text-gray-700">
              학년, 학점 등을 입력하면 지원 가능 여부를 알려 드려요.
            </span>
          </p>
          <Link to="/me" className={cn(buttonStyles(), 'shrink-0')}>
            내 조건 입력하기
          </Link>
        </div>
      )}

      <div className="flex h-12 items-center gap-2.5 rounded-2xl bg-gray-100 pl-4 focus-within:outline-2 focus-within:outline-accent">
        <SearchIcon className="shrink-0 text-gray-500" />
        <label htmlFor="program-search" className="sr-only">
          공고 검색
        </label>
        <input
          id="program-search"
          type="search"
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value)
            update({ search: event.target.value })
          }}
          placeholder="공고 이름, 기관으로 검색"
          className="h-full min-w-0 flex-1 bg-transparent pr-4 text-base text-gray-900 outline-none placeholder:text-gray-700"
        />
      </div>
      <p className="mt-2 text-xs text-gray-500">
        지금 보이는 공고는 서비스 시연을 위해 만든 예시예요. 국민대학교 공식
        서비스가 아니에요.
      </p>

      <div className="-mx-5 mt-3 flex items-center justify-between border-b border-gray-200 px-5">
        <div role="group" aria-label="보기" className="flex gap-4">
          {VIEWS.map((view) => {
            const active = query.view === view.id
            return (
              <button
                key={view.id}
                type="button"
                aria-pressed={active}
                onClick={() => update({ view: view.id })}
                className={cn(
                  'relative flex items-center gap-1 py-3 text-[15px]',
                  active
                    ? 'font-bold text-gray-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-gray-900'
                    : 'font-medium text-gray-500',
                )}
              >
                {view.id === 'saved' && (
                  <StarIcon
                    filled
                    width={14}
                    height={14}
                    className="stroke-brand-yellow-strong text-brand-yellow"
                  />
                )}
                {view.label}
                <small className="text-[13px] font-bold">
                  {viewCount(view.id)}
                </small>
              </button>
            )
          })}
        </div>
        <div className="relative flex items-center">
          <select
            aria-label="정렬"
            value={query.sort}
            onChange={(event) => update({ sort: event.target.value as SortId })}
            className="cursor-pointer appearance-none bg-transparent py-1 pr-5 pl-1 text-sm font-medium text-gray-700"
          >
            {SORTS.map((sort) => (
              <option key={sort.id} value={sort.id}>
                {sort.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 fill-none stroke-gray-700 stroke-2"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <div
        role="group"
        aria-label="카테고리"
        className="scrollbar-none -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5"
      >
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex h-9 shrink-0 items-center rounded-full border border-dashed border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-500"
        >
          초기화
        </button>
        {CATEGORIES.map((category) => (
          <Chip
            key={category.id}
            selected={query.category === category.id}
            onClick={() =>
              update({
                category: query.category === category.id ? null : category.id,
              })
            }
          >
            {category.label}
            <small className="text-xs font-bold">
              {categoryCount(category.id)}
            </small>
          </Chip>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        공고 {rows.length}개
      </p>

      {rows.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-2.5">
          {rows.map(({ program, eligibility }) => (
            <li key={program.id} className="flex">
              <ProgramCard
                program={program}
                today={today}
                badges={
                  hasProfile ? [ELIGIBILITY_META[eligibility.status]] : []
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          view={query.view}
          hasProfile={hasProfile}
          hasBookmarks={bookmarks.length > 0}
          onReset={resetFilters}
        />
      )}
    </section>
  )
}

/**
 * The view-specific messages only apply when the view itself is empty; when search or a category
 * hides everything, the general "no results" message with a reset button is shown instead.
 */
function EmptyState({
  view,
  hasProfile,
  hasBookmarks,
  onReset,
}: {
  view: ViewId
  hasProfile: boolean
  hasBookmarks: boolean
  onReset: () => void
}) {
  if (view === 'eligible' && !hasProfile) {
    return (
      <div className="mt-10 text-center">
        <p className="font-semibold text-gray-900">
          내 조건을 입력하면 지원 가능한 공고를 모아 볼 수 있어요
        </p>
        <Link to="/me" className={cn(buttonStyles(), 'mt-4')}>
          내 조건 입력하기
        </Link>
      </div>
    )
  }
  if (view === 'saved' && !hasBookmarks) {
    return (
      <div className="mt-10 text-center">
        <p className="font-semibold text-gray-900">아직 찜한 공고가 없어요</p>
        <p className="mt-1 text-sm text-gray-700">
          공고 카드의 별을 눌러 관심 있는 공고를 모아 보세요.
        </p>
      </div>
    )
  }
  return (
    <div className="mt-10 text-center">
      <p className="font-semibold text-gray-900">조건에 맞는 공고가 없어요</p>
      <p className="mt-1 text-sm text-gray-700">
        검색어나 카테고리를 바꿔 보세요.
      </p>
      <button
        type="button"
        onClick={onReset}
        className={cn(buttonStyles({ variant: 'secondary' }), 'mt-4')}
      >
        필터 초기화
      </button>
    </div>
  )
}
