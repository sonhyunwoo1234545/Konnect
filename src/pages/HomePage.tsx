import { useSearchParams } from 'react-router'
import { SearchIcon } from '../components/icons/ActionIcons'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import { listPrograms } from '../data/programRepository'
import { CATEGORIES, type CategoryId } from '../domain/program'
import ProgramCard from '../features/programs/ProgramCard'
import {
  DEFAULT_QUERY,
  isCategoryId,
  isSortId,
  queryPrograms,
  SORTS,
  type ProgramQuery,
  type SortId,
} from '../features/programs/programFilters'
import { toDateKey } from '../lib/date'

/** Filters live in the URL (`?category=&q=&sort=`) so they survive going back from a detail page. */
function useProgramQuery() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category')
  const sort = params.get('sort')
  const query: ProgramQuery = {
    category: isCategoryId(category) ? category : DEFAULT_QUERY.category,
    search: params.get('q') ?? DEFAULT_QUERY.search,
    sort: isSortId(sort) ? sort : DEFAULT_QUERY.sort,
  }

  function update(next: Partial<ProgramQuery>) {
    const merged = { ...query, ...next }
    const nextParams = new URLSearchParams()
    if (merged.category) nextParams.set('category', merged.category)
    if (merged.search) nextParams.set('q', merged.search)
    if (merged.sort !== DEFAULT_QUERY.sort) nextParams.set('sort', merged.sort)
    setParams(nextParams, { replace: true })
  }

  return [query, update] as const
}

export default function HomePage() {
  const [query, update] = useProgramQuery()
  const today = toDateKey(new Date())
  const programs = queryPrograms(listPrograms(), query, today)
  const filtered = query.category !== null || query.search.trim() !== ''

  const selectCategory = (category: CategoryId | null) => update({ category })

  return (
    <section>
      <header>
        <h1 className="text-2xl font-bold md:text-3xl">공고 모아보기</h1>
        <p className="mt-2 text-gray-700">
          흩어진 국민대학교의 장학금, 인턴, 교내 프로그램을 한곳에서 확인하세요.
        </p>
        <p className="mt-1 text-sm text-gray-500">
          지금 보이는 공고는 서비스 시연을 위해 만든 예시예요.
        </p>
      </header>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <label htmlFor="program-search" className="sr-only">
            공고 검색
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
          <input
            id="program-search"
            type="search"
            value={query.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="공고 이름, 기관, 내용으로 검색"
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pr-3 pl-10 text-base placeholder:text-gray-500 focus:border-brand-navy"
          />
        </div>

        <div
          role="group"
          aria-label="카테고리"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
        >
          <Chip
            selected={query.category === null}
            onClick={() => selectCategory(null)}
          >
            전체
          </Chip>
          {CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              selected={query.category === category.id}
              onClick={() => selectCategory(category.id)}
            >
              {category.label}
            </Chip>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-700" aria-live="polite">
            공고 <strong className="text-gray-900">{programs.length}</strong>개
          </p>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            정렬
            <select
              value={query.sort}
              onChange={(event) =>
                update({ sort: event.target.value as SortId })
              }
              className="h-9 rounded-lg border border-gray-200 bg-white px-2 text-sm text-gray-900"
            >
              {SORTS.map((sort) => (
                <option key={sort.id} value={sort.id}>
                  {sort.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {programs.length > 0 ? (
        <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {programs.map((program) => (
            <li key={program.id} className="flex">
              <ProgramCard program={program} today={today} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 text-center">
          <p className="font-semibold text-gray-900">
            조건에 맞는 공고가 없어요
          </p>
          <p className="mt-1 text-sm text-gray-700">
            검색어나 카테고리를 바꿔 보세요.
          </p>
          {filtered && (
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => update({ category: null, search: '' })}
            >
              필터 초기화
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
