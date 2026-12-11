import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppRoutes from '../app/AppRoutes'
import { bookmarkStore, toggleBookmark } from '../stores/bookmarkStore'
import { profileStore, saveProfile } from '../stores/profileStore'

function renderApp(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 9))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.localStorage.clear()
  bookmarkStore.resetCache()
  profileStore.resetCache()
})

describe('MyPage', () => {
  it('shows counts that link to the matching home views', () => {
    saveProfile({ grade: 3, status: 'enrolled', gpa: 3.8 })
    toggleBookmark('scholarship-merit')
    renderApp('/me')
    expect(
      screen.getByRole('link', { name: /^지원 가능한 공고/ }),
    ).toHaveAttribute('href', '/?view=eligible')
    const savedLink = screen.getByRole('link', { name: /^찜한 공고/ })
    expect(savedLink).toHaveAttribute('href', '/?view=saved')
    expect(savedLink).toHaveTextContent('1개')
  })

  it('shows a dash instead of an eligible count before any condition', () => {
    renderApp('/me')
    expect(
      screen.getByRole('link', { name: /^지원 가능한 공고/ }),
    ).toHaveTextContent('–')
  })

  it('lists bookmarked programs with their deadline', () => {
    toggleBookmark('scholarship-merit')
    renderApp('/me')
    const list = screen.getByRole('region', { name: '찜한 공고' })
    const link = within(list).getByRole('link', {
      name: /성적우수 장학생 선발/,
    })
    expect(link).toHaveAttribute('href', '/programs/scholarship-merit')
    expect(within(link).getByText('D-5')).toBeInTheDocument()
  })

  it('explains an empty bookmark list', () => {
    renderApp('/me')
    expect(screen.getByText(/아직 찜한 공고가 없어요/)).toBeInTheDocument()
  })

  it('clears all conditions after confirmation', () => {
    saveProfile({ grade: 2, gpa: 3.5 })
    const confirm = vi.spyOn(window, 'confirm')
    renderApp('/me')

    confirm.mockReturnValueOnce(false)
    fireEvent.click(
      screen.getByRole('button', { name: '입력한 조건 모두 지우기' }),
    )
    expect(profileStore.read()).toEqual({ grade: 2, gpa: 3.5 })

    confirm.mockReturnValueOnce(true)
    fireEvent.click(
      screen.getByRole('button', { name: '입력한 조건 모두 지우기' }),
    )
    expect(profileStore.read()).toEqual({})
    expect(screen.getByLabelText('학년')).toHaveValue('')
    expect(screen.getByRole('textbox', { name: '평균 학점' })).toHaveValue('')
  })

  it('also clears an unsaved invalid GPA and its message', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderApp('/me')
    fireEvent.change(screen.getByLabelText('학년'), { target: { value: '3' } })
    const gpa = screen.getByRole('textbox', { name: '평균 학점' })
    fireEvent.change(gpa, { target: { value: '4.9' } })
    expect(gpa).toHaveAttribute('aria-invalid', 'true')

    fireEvent.click(
      screen.getByRole('button', { name: '입력한 조건 모두 지우기' }),
    )
    const cleared = screen.getByRole('textbox', { name: '평균 학점' })
    expect(cleared).toHaveValue('')
    expect(cleared).not.toHaveAttribute('aria-invalid')
    expect(
      screen.queryByText('0.00부터 4.50까지, 소수 둘째 자리까지 적어 주세요'),
    ).not.toBeInTheDocument()
  })

  it('updates the detail page result after conditions change', () => {
    // Bookmark first so the my page links back to the program.
    renderApp('/programs/scholarship-merit')
    fireEvent.click(screen.getByRole('button', { name: '찜하기' }))
    fireEvent.click(screen.getByRole('link', { name: '내 조건 입력하기' }))

    fireEvent.change(screen.getByLabelText('학년'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('학적 상태'), {
      target: { value: 'enrolled' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: '평균 학점' }), {
      target: { value: '3.9' },
    })

    const list = screen.getByRole('region', { name: '찜한 공고' })
    fireEvent.click(
      within(list).getByRole('link', { name: /성적우수 장학생 선발/ }),
    )
    expect(
      screen.getByRole('heading', { level: 1, name: '성적우수 장학생 선발' }),
    ).toBeInTheDocument()
    expect(screen.getByText('지원 가능')).toBeInTheDocument()
    expect(screen.getAllByText('충족')).toHaveLength(3)
  })
})
