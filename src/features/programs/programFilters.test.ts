import { describe, expect, it } from 'vitest'
import type { Program } from '../../domain/program'
import {
  DEFAULT_QUERY,
  isCategoryId,
  isSortId,
  matchesSearch,
  queryPrograms,
} from './programFilters'

const TODAY = '2026-12-11'

function program(overrides: Partial<Program> & { id: string }): Program {
  return {
    title: overrides.id,
    organizer: '학생지원팀',
    category: 'scholarship',
    summary: '',
    description: '',
    applyStart: '2026-12-01',
    deadline: '2026-12-20',
    requirements: [],
    otherRequirements: [],
    ...overrides,
  }
}

const PROGRAMS = [
  program({ id: 'later', deadline: '2026-12-25', applyStart: '2026-12-10' }),
  program({ id: 'closed-old', deadline: '2026-12-01' }),
  program({ id: 'rolling', deadline: null, applyStart: '2026-12-09' }),
  program({ id: 'today', deadline: '2026-12-11', category: 'job' }),
  program({ id: 'closed-recent', deadline: '2026-12-10' }),
  program({ id: 'soon', deadline: '2026-12-13', applyStart: '2026-12-05' }),
]

const ids = (list: Program[]) => list.map((item) => item.id)

describe('queryPrograms', () => {
  it('sorts by deadline: soonest first, rolling after, closed last', () => {
    expect(ids(queryPrograms(PROGRAMS, DEFAULT_QUERY, TODAY))).toEqual([
      'today',
      'soon',
      'later',
      'rolling',
      'closed-recent',
      'closed-old',
    ])
  })

  it('sorts by newest start date and still keeps closed programs last', () => {
    const result = queryPrograms(
      PROGRAMS,
      { ...DEFAULT_QUERY, sort: 'latest' },
      TODAY,
    )
    expect(ids(result).slice(0, 2)).toEqual(['later', 'rolling'])
    expect(ids(result).slice(-2)).toEqual(['closed-recent', 'closed-old'])
  })

  it('filters by category', () => {
    const result = queryPrograms(
      PROGRAMS,
      { ...DEFAULT_QUERY, category: 'job' },
      TODAY,
    )
    expect(ids(result)).toEqual(['today'])
  })

  it('does not change the input array', () => {
    const copy = [...PROGRAMS]
    queryPrograms(PROGRAMS, DEFAULT_QUERY, TODAY)
    expect(PROGRAMS).toEqual(copy)
  })
})

describe('matchesSearch', () => {
  const item = program({
    id: 'p',
    title: 'IT 기업 겨울방학 인턴십',
    organizer: '경력개발센터',
    summary: '6주간 인턴으로 일합니다.',
    category: 'job',
  })

  it.each([
    ['인턴', true],
    ['it기업', true],
    ['경력 개발', true],
    ['취업', true],
    ['장학', false],
    ['   ', true],
  ])('"%s" → %s', (search, expected) => {
    expect(matchesSearch(item, search)).toBe(expected)
  })
})

describe('query param guards', () => {
  it('accepts only known ids', () => {
    expect(isCategoryId('global')).toBe(true)
    expect(isCategoryId('nope')).toBe(false)
    expect(isCategoryId(null)).toBe(false)
    expect(isSortId('latest')).toBe(true)
    expect(isSortId('random')).toBe(false)
  })
})
