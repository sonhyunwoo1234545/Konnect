import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SAMPLE_PROGRAMS } from '../data/samplePrograms'
import { bookmarkStore } from '../stores/bookmarkStore'
import HomePage from './HomePage'

function LocationProbe() {
  const location = useLocation()
  return <output data-testid="location">{location.search}</output>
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
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

const cardTitles = () =>
  within(screen.getByRole('list'))
    .getAllByRole('heading', { level: 2 })
    .map((heading) => heading.textContent)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 9))
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
  bookmarkStore.resetCache()
})

describe('HomePage', () => {
  it('lists every sample program, soonest deadline first', () => {
    renderHome()
    const titles = cardTitles()
    expect(titles).toHaveLength(SAMPLE_PROGRAMS.length)
    expect(titles[0]).toBe('신입생 정착 장학금') // closes today
    expect(screen.getByText(`${SAMPLE_PROGRAMS.length}`)).toBeInTheDocument()
  })

  it('filters by category and puts it in the URL', () => {
    renderHome()
    fireEvent.click(screen.getByRole('button', { name: '한국어·문화' }))
    expect(screen.getByRole('button', { name: '한국어·문화' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(cardTitles()).toHaveLength(3)
    expect(screen.getByTestId('location')).toHaveTextContent('?category=korean')
  })

  it('restores filters from the URL', () => {
    renderHome('/?category=global&q=교환')
    expect(screen.getByRole('searchbox', { name: '공고 검색' })).toHaveValue(
      '교환',
    )
    expect(cardTitles()).toEqual(['해외 교환학생 파견'])
  })

  it('ignores unknown values in the URL', () => {
    renderHome('/?category=nope&sort=random')
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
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
    const jobCount = SAMPLE_PROGRAMS.filter(
      (program) => program.category === 'job',
    ).length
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
    // Yesterday's program is closed and sorts after the open and rolling ones.
    expect(titles.indexOf('신입생 정착 장학금')).toBeGreaterThan(
      titles.indexOf('현직자 직무 멘토링'),
    )
  })

  it('says the programs are samples', () => {
    renderHome()
    expect(screen.getByText(/서비스 시연을 위해 만든 예시/)).toBeInTheDocument()
  })
})
