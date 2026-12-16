import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import AppRoutes from './AppRoutes'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('AppRoutes', () => {
  it('shows the home page at /', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 1, name: '공고 모아보기' }),
    ).toBeInTheDocument()
  })

  it.each([
    ['/calendar', '달력'],
    ['/me', '마이'],
    ['/programs/scholarship-merit', '성적우수 장학생 선발'],
  ])('shows the page for %s', (path, heading) => {
    renderAt(path)
    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument()
  })

  it('shows the not-found page for an unknown path', () => {
    renderAt('/no-such-page')
    expect(
      screen.getByRole('heading', { name: '페이지를 찾을 수 없어요' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: '홈으로 돌아가기' }),
    ).toHaveAttribute('href', '/')
  })
})
