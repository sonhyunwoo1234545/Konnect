import { act, fireEvent, render, screen, within } from '@testing-library/react'
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SAMPLE_PROGRAMS } from '../data/samplePrograms'
import { bookmarkStore, toggleBookmark } from '../stores/bookmarkStore'
import { profileStore, saveProfile } from '../stores/profileStore'
import HomePage from './HomePage'

function LocationProbe() {
  const location = useLocation()
  return <output data-testid="location">{location.search}</output>
}

function BackButton() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      뒤로 가기
    </button>
  )
}

function renderHome(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <HomePage />
              <LocationProbe />
              <Link to="/">홈 메뉴</Link>
              <BackButton />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

const cardTitles = () =>
  screen.queryByRole('list')
    ? within(screen.getByRole('list'))
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
    : []

const cardOf = (title: string) =>
  screen.getByRole('heading', { level: 2, name: title }).closest('article')!

// Chips and view tabs include a count, e.g. "장학 5", so match the start of the name.
const chip = (label: string) =>
  within(screen.getByRole('group', { name: '카테고리' })).getByRole('button', {
    name: new RegExp(`^${label}`),
  })
const viewTab = (label: string) =>
  within(screen.getByRole('group', { name: '보기' })).getByRole('button', {
    name: new RegExp(`^${label}`),
  })

const PROFILE = {
  grade: 3,
  status: 'enrolled',
  gpa: 3.8,
  income: 5,
  nationality: 'domestic',
  college: 'business',
} as const

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 9))
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
  bookmarkStore.resetCache()
  profileStore.resetCache()
})

describe('HomePage list', () => {
  it('lists every sample program, soonest deadline first', () => {
    renderHome()
    const titles = cardTitles()
    expect(titles).toHaveLength(SAMPLE_PROGRAMS.length)
    expect(titles[0]).toBe('신입생 정착 장학금') // closes today
    expect(viewTab('전체')).toHaveTextContent(`${SAMPLE_PROGRAMS.length}`)
  })

  it('shows how many programs each category has', () => {
    renderHome()
    const korean = SAMPLE_PROGRAMS.filter((p) => p.category === 'korean')
    expect(chip('한국어·문화')).toHaveTextContent(`${korean.length}`)
  })

  it('filters by category, toggles it off, and keeps it in the URL', () => {
    renderHome()
    fireEvent.click(chip('한국어·문화'))
    expect(chip('한국어·문화')).toHaveAttribute('aria-pressed', 'true')
    expect(cardTitles()).toHaveLength(3)
    expect(screen.getByTestId('location')).toHaveTextContent('?category=korean')
    fireEvent.click(chip('한국어·문화'))
    expect(cardTitles()).toHaveLength(SAMPLE_PROGRAMS.length)
  })

  it('restores filters from the URL', () => {
    renderHome('/?category=global&q=교환')
    expect(screen.getByRole('searchbox', { name: '공고 검색' })).toHaveValue(
      '교환',
    )
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
  })

  it('ignores unknown values in the URL', () => {
    renderHome('/?category=nope&sort=random&view=other')
    expect(viewTab('전체')).toHaveAttribute('aria-pressed', 'true')
    expect(cardTitles()).toHaveLength(SAMPLE_PROGRAMS.length)
  })

  it('searches as the user types', () => {
    renderHome()
    fireEvent.change(screen.getByRole('searchbox', { name: '공고 검색' }), {
      target: { value: '체험형' },
    })
    expect(cardTitles()).toEqual(['공공기관 체험형 인턴'])
  })

  it('also finds programs by category name', () => {
    renderHome()
    fireEvent.change(screen.getByRole('searchbox', { name: '공고 검색' }), {
      target: { value: '인턴' },
    })
    const jobCount = SAMPLE_PROGRAMS.filter((p) => p.category === 'job').length
    expect(cardTitles()).toHaveLength(jobCount)
  })

  it('changes the sort order', () => {
    renderHome()
    fireEvent.change(screen.getByRole('combobox', { name: '정렬' }), {
      target: { value: 'latest' },
    })
    expect(cardTitles()[0]).toBe('외국인 유학생 버디 프로그램') // opened today
    expect(screen.getByTestId('location')).toHaveTextContent('?sort=latest')
  })

  it('keeps every keystroke in the search box and mirrors it to the URL', () => {
    renderHome()
    const box = screen.getByRole('searchbox', { name: '공고 검색' })
    for (const text of ['인', '인터', '인턴']) {
      fireEvent.change(box, { target: { value: text } })
      expect(box).toHaveValue(text)
    }
    expect(screen.getByTestId('location')).toHaveTextContent(
      `?q=${encodeURIComponent('인턴')}`,
    )
  })

  it('clears the search when the home menu is opened again', () => {
    renderHome('/?q=교환')
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
    fireEvent.click(screen.getByRole('link', { name: '홈 메뉴' }))
    expect(screen.getByRole('searchbox', { name: '공고 검색' })).toHaveValue('')
    expect(cardTitles()).toHaveLength(SAMPLE_PROGRAMS.length)
  })

  it('restores the search when going back after the home menu', () => {
    renderHome()
    const box = () => screen.getByRole('searchbox', { name: '공고 검색' })
    fireEvent.change(box(), { target: { value: '교환' } })
    fireEvent.click(screen.getByRole('link', { name: '홈 메뉴' }))
    expect(box()).toHaveValue('')
    fireEvent.click(screen.getByRole('button', { name: '뒤로 가기' }))
    expect(screen.getByTestId('location')).toHaveTextContent(
      `?q=${encodeURIComponent('교환')}`,
    )
    expect(box()).toHaveValue('교환')
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
  })

  it('keeps the typed search when another filter changes', () => {
    renderHome()
    fireEvent.change(screen.getByRole('searchbox', { name: '공고 검색' }), {
      target: { value: '장학' },
    })
    fireEvent.click(chip('장학'))
    expect(screen.getByRole('searchbox', { name: '공고 검색' })).toHaveValue(
      '장학',
    )
    expect(screen.getByTestId('location')).toHaveTextContent(
      'category=scholarship',
    )
  })

  it('resets search and category with the reset chip', () => {
    renderHome('/?category=korean&q=특강')
    fireEvent.click(chip('초기화'))
    expect(cardTitles()).toHaveLength(SAMPLE_PROGRAMS.length)
    expect(screen.getByRole('searchbox', { name: '공고 검색' })).toHaveValue('')
  })

  it('shows an empty state with a reset button', () => {
    renderHome('/?q=없는공고')
    expect(screen.getByText('조건에 맞는 공고가 없어요')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '필터 초기화' }))
    expect(cardTitles()).toHaveLength(SAMPLE_PROGRAMS.length)
  })

  it('updates deadline labels after midnight on an open page', () => {
    renderHome()
    expect(cardTitles()[0]).toBe('신입생 정착 장학금') // closes today (12-11)
    vi.setSystemTime(new Date(2026, 11, 12, 9))
    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    const titles = cardTitles()
    expect(titles[0]).toBe('학교 홍보대사 모집') // now the one closing today
    expect(titles.indexOf('신입생 정착 장학금')).toBeGreaterThan(
      titles.indexOf('현직자 직무 멘토링'),
    )
  })

  it('says the programs are samples', () => {
    renderHome()
    expect(screen.getByText(/서비스 시연을 위해 만든 예시/)).toBeInTheDocument()
  })
})

describe('HomePage views', () => {
  it('shows bookmarked programs in the 찜 view', () => {
    toggleBookmark('global-exchange')
    renderHome()
    expect(viewTab('찜')).toHaveTextContent('1')
    fireEvent.click(viewTab('찜'))
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
    expect(screen.getByTestId('location')).toHaveTextContent('?view=saved')
  })

  it('tells filters apart from an empty 찜 view', () => {
    toggleBookmark('global-exchange')
    renderHome('/?view=saved&q=없는공고')
    expect(
      screen.queryByText('아직 찜한 공고가 없어요'),
    ).not.toBeInTheDocument()
    expect(screen.getByText('조건에 맞는 공고가 없어요')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '필터 초기화' }))
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
  })

  it('explains an empty 찜 view', () => {
    renderHome('/?view=saved')
    expect(screen.getByText('아직 찜한 공고가 없어요')).toBeInTheDocument()
  })

  it('asks for conditions in the 지원 가능 view when none are saved', () => {
    renderHome('/?view=eligible')
    expect(viewTab('지원 가능')).toHaveTextContent('0')
    expect(
      screen.getByText(
        '내 조건을 입력하면 지원 가능한 공고를 모아 볼 수 있어요',
      ),
    ).toBeInTheDocument()
  })

  it('lists only eligible programs in the 지원 가능 view', () => {
    saveProfile(PROFILE)
    renderHome('/?view=eligible')
    const titles = cardTitles()
    expect(titles.length).toBeGreaterThan(0)
    expect(titles.length).toBeLessThan(SAMPLE_PROGRAMS.length)
    for (const title of titles) {
      expect(within(cardOf(title!)).getByText('지원 가능')).toBeInTheDocument()
    }
    expect(viewTab('지원 가능')).toHaveTextContent(`${titles.length}`)
  })
})

describe('HomePage eligibility badges', () => {
  it('invites the user to enter conditions and shows no result badges', () => {
    renderHome()
    expect(
      screen.getAllByRole('link', { name: '내 조건 입력하기' })[0],
    ).toHaveAttribute('href', '/me')
    expect(
      within(cardOf('성적우수 장학생 선발')).queryByText('지원 가능'),
    ).not.toBeInTheDocument()
  })

  it('shows a result badge on each card once conditions exist', () => {
    saveProfile(PROFILE)
    renderHome()
    expect(
      screen.queryByRole('link', { name: '내 조건 입력하기' }),
    ).not.toBeInTheDocument()
    expect(
      within(cardOf('성적우수 장학생 선발')).getByText('지원 가능'),
    ).toBeInTheDocument()
    expect(
      within(cardOf('신입생 정착 장학금')).getByText('지원 불가'),
    ).toBeInTheDocument()
    expect(
      within(cardOf('IT 기업 겨울방학 인턴십')).getByText('원문 확인 필요'),
    ).toBeInTheDocument()
  })

  it('asks for missing information on the card', () => {
    saveProfile({ grade: 3 })
    renderHome()
    expect(
      within(cardOf('성적우수 장학생 선발')).getByText('정보 입력 필요'),
    ).toBeInTheDocument()
  })
})
