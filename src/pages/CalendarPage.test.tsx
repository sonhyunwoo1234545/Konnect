import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bookmarkStore, toggleBookmark } from '../stores/bookmarkStore'
import CalendarPage from './CalendarPage'

function LocationProbe() {
  return <output data-testid="location">{useLocation().search}</output>
}

function renderCalendar(path = '/calendar') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/calendar"
          element={
            <>
              <CalendarPage />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 9))
})

afterEach(() => {
  vi.useRealTimers()
  window.localStorage.clear()
  bookmarkStore.resetCache()
})

describe('CalendarPage', () => {
  it('invites the user to bookmark programs when there are none', () => {
    renderCalendar()
    expect(screen.getByText('아직 찜한 공고가 없어요')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '공고 둘러보기' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('draws bookmarked programs as links named with their period', () => {
    toggleBookmark('scholarship-merit') // 12-04 ~ 12-16
    renderCalendar()
    expect(
      screen.getByRole('heading', { level: 2, name: '2026년 12월' }),
    ).toBeInTheDocument()
    // The period crosses three weeks, so the bar is drawn in three pieces.
    const bars = screen.getAllByRole('link', {
      name: '성적우수 장학생 선발, 12월 4일(금)부터 12월 16일(수)까지',
    })
    expect(bars).toHaveLength(3)
    expect(bars[0]).toHaveAttribute('href', '/programs/scholarship-merit')
    expect(screen.getByText('(오늘)')).toBeInTheDocument()
  })

  it('moves between months and keeps the month in the URL', () => {
    toggleBookmark('scholarship-merit')
    renderCalendar()
    fireEvent.click(screen.getByRole('button', { name: '다음 달' }))
    expect(
      screen.getByRole('heading', { level: 2, name: '2027년 1월' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('month=2027-01')
    expect(
      screen.queryByRole('link', { name: /성적우수/ }),
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '이전 달' }))
    fireEvent.click(screen.getByRole('button', { name: '이전 달' }))
    expect(
      screen.getByRole('heading', { level: 2, name: '2026년 11월' }),
    ).toBeInTheDocument()
  })

  it('opens the month from the URL and ignores a broken value', () => {
    toggleBookmark('scholarship-merit')
    renderCalendar('/calendar?month=2027-02')
    expect(
      screen.getByRole('heading', { level: 2, name: '2027년 2월' }),
    ).toBeInTheDocument()
  })

  it('falls back to this month for an invalid month', () => {
    toggleBookmark('scholarship-merit')
    renderCalendar('/calendar?month=2026-13')
    expect(
      screen.getByRole('heading', { level: 2, name: '2026년 12월' }),
    ).toBeInTheDocument()
  })

  it.each(['9999-12', '0050-01'])(
    'falls back to this month for the out-of-range month %s',
    (month) => {
      toggleBookmark('scholarship-merit')
      renderCalendar(`/calendar?month=${month}`)
      expect(
        screen.getByRole('heading', { level: 2, name: '2026년 12월' }),
      ).toBeInTheDocument()
    },
  )

  it('stops at the first and last supported months', () => {
    toggleBookmark('scholarship-merit')
    renderCalendar('/calendar?month=1970-01')
    expect(screen.getByRole('button', { name: '이전 달' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '다음 달' })).toBeEnabled()
  })

  it('cannot move past the last supported month', () => {
    toggleBookmark('scholarship-merit')
    renderCalendar('/calendar?month=2100-12')
    const next = screen.getByRole('button', { name: '다음 달' })
    expect(next).toBeDisabled()
    fireEvent.click(next)
    expect(
      screen.getByRole('heading', { level: 2, name: '2100년 12월' }),
    ).toBeInTheDocument()
  })

  it('lists this month and rolling programs in the list view', () => {
    toggleBookmark('global-exchange') // ends 12-29
    toggleBookmark('job-mentoring') // rolling
    renderCalendar()
    expect(
      screen.getByText(/상시 모집 공고 1개는 목록으로 보기에서/),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '목록으로 보기' }))
    expect(
      screen.getByRole('button', { name: '목록으로 보기' }),
    ).toHaveAttribute('aria-pressed', 'true')
    const list = screen.getByRole('list')
    const items = within(list).getAllByRole('link')
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('해외 교환학생 파견'),
      expect.stringContaining('현직자 직무 멘토링'),
    ])
    expect(
      within(items[1]).getByText('상시 모집', { selector: 'p' }),
    ).toBeInTheDocument()
  })

  it('lists programs that only touch the days of the next month shown on the grid', () => {
    // 2026-11's last week runs to 12-05; this program opens on 12-04.
    toggleBookmark('scholarship-merit')
    renderCalendar('/calendar?month=2026-11&view=list')
    expect(
      screen.getByRole('link', { name: /성적우수 장학생 선발/ }),
    ).toBeInTheDocument()
  })

  it('shows +N when a week has more bars than fit', () => {
    for (const id of [
      'scholarship-merit',
      'scholarship-need',
      'job-it-intern',
      'job-public-intern',
      'global-exchange',
    ]) {
      toggleBookmark(id)
    }
    renderCalendar()
    expect(screen.getAllByText(/^\+\d+$/).length).toBeGreaterThan(0)
  })
})
