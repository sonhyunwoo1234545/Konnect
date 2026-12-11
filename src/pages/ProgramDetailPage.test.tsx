import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bookmarkStore } from '../stores/bookmarkStore'
import { profileStore, saveProfile } from '../stores/profileStore'
import ProgramDetailPage from './ProgramDetailPage'

function renderDetail(entries: string[]) {
  render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <Routes>
        <Route path="/" element={<h1>목록</h1>} />
        <Route path="/programs/:id" element={<ProgramDetailPage />} />
        <Route path="/me" element={<h1>마이</h1>} />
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
  profileStore.resetCache()
})

describe('ProgramDetailPage', () => {
  it('shows the program header and summary', () => {
    renderDetail(['/programs/scholarship-merit'])
    expect(
      screen.getByRole('heading', { level: 1, name: '성적우수 장학생 선발' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D-5')).toBeInTheDocument()
    expect(
      screen.getAllByText('12월 4일(금) ~ 12월 16일(수)')[0],
    ).toBeInTheDocument()
    expect(screen.getByText('주관')).toBeInTheDocument()
    expect(
      screen.getByText(/직전 학기 평균 학점 3.5 이상인 2~4학년/),
    ).toBeInTheDocument()
  })

  it('shows D-DAY on the last day and "상시 모집" without a deadline', () => {
    renderDetail(['/programs/scholarship-freshman'])
    expect(screen.getByText('D-DAY')).toBeInTheDocument()
  })

  it('describes rolling programs', () => {
    renderDetail(['/programs/job-mentoring'])
    expect(screen.getAllByText(/상시 모집/)[0]).toBeInTheDocument()
  })

  it('explains eligibility with the saved profile', () => {
    saveProfile({ grade: 3, status: 'enrolled', gpa: 3.8 })
    renderDetail(['/programs/scholarship-merit'])
    expect(screen.getByText('지원 가능')).toBeInTheDocument()
    expect(screen.getAllByText('충족')).toHaveLength(3)
    expect(
      screen.getByRole('link', { name: '내 조건 수정하기' }),
    ).toHaveAttribute('href', '/me')
  })

  it('invites to enter conditions when none are saved', () => {
    renderDetail(['/programs/scholarship-merit'])
    expect(
      screen.getByRole('link', { name: '내 조건 입력하기' }),
    ).toBeInTheDocument()
  })

  it('bookmarks from the bottom bar', () => {
    renderDetail(['/programs/scholarship-merit'])
    const button = screen.getByRole('button', { name: '찜하고 달력에 추가' })
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveTextContent('찜함 · 달력에 추가됨')
    expect(bookmarkStore.read()).toEqual(['scholarship-merit'])
  })

  it('goes back in history when the user came from the list', () => {
    renderDetail(['/', '/programs/scholarship-merit'])
    fireEvent.click(screen.getByRole('button', { name: '뒤로' }))
    expect(screen.getByRole('heading', { name: '목록' })).toBeInTheDocument()
  })

  it('goes to the list when opened directly', () => {
    renderDetail(['/programs/scholarship-merit'])
    fireEvent.click(screen.getByRole('button', { name: '뒤로' }))
    expect(screen.getByRole('heading', { name: '목록' })).toBeInTheDocument()
  })

  it('handles an unknown program', () => {
    renderDetail(['/programs/nope'])
    expect(
      screen.getByRole('heading', { name: '공고를 찾을 수 없어요' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '공고 목록으로' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
