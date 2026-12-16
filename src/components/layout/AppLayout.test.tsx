import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import AppRoutes from '../../app/AppRoutes'
import { isNavActive, NAV_ITEMS } from './navItems'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

// Both menus are in the DOM; CSS shows one of them per screen width.
const menus = () => [
  screen.getByRole('navigation', { name: '주요 메뉴' }),
  screen.getByRole('navigation', { name: '하단 메뉴' }),
]

describe('AppLayout navigation', () => {
  it('shows the same three tabs in the PC and mobile menus', () => {
    renderAt('/')
    for (const menu of menus()) {
      const links = within(menu).getAllByRole('link')
      expect(links.map((link) => link.textContent)).toEqual([
        '홈',
        '달력',
        '마이',
      ])
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/',
        '/calendar',
        '/me',
      ])
    }
  })

  it('links every logo home with the full service name', () => {
    renderAt('/me')
    const logos = screen.getAllByRole('link', { name: 'Kookminet' })
    expect(logos.length).toBeGreaterThan(0)
    for (const logo of logos) expect(logo).toHaveAttribute('href', '/')
  })

  it('marks only the current tab in both menus', () => {
    renderAt('/calendar')
    for (const menu of menus()) {
      expect(within(menu).getByRole('link', { name: '달력' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      expect(
        within(menu).getByRole('link', { name: '홈' }),
      ).not.toHaveAttribute('aria-current')
    }
  })

  it('moves to the page of the tab that was clicked', () => {
    renderAt('/')
    const [, bottom] = menus()
    fireEvent.click(within(bottom).getByRole('link', { name: '마이' }))
    expect(
      screen.getByRole('heading', { level: 1, name: '마이' }),
    ).toBeInTheDocument()
    expect(within(bottom).getByRole('link', { name: '마이' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('keeps the home tab active on a program detail page', () => {
    renderAt('/programs/scholarship-merit')
    expect(
      within(screen.getByRole('navigation', { name: '주요 메뉴' })).getByRole(
        'link',
        { name: '홈' },
      ),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('hides the mobile tab bar on a program detail page', () => {
    renderAt('/programs/scholarship-merit')
    expect(
      screen.queryByRole('navigation', { name: '하단 메뉴' }),
    ).not.toBeInTheDocument()
  })
})

describe('isNavActive', () => {
  const [home, calendar] = NAV_ITEMS

  it('matches home only at / or under /programs', () => {
    expect(isNavActive('/', home)).toBe(true)
    expect(isNavActive('/programs/3', home)).toBe(true)
    expect(isNavActive('/calendar', home)).toBe(false)
    expect(isNavActive('/programsx', home)).toBe(false)
  })

  it('matches a tab and its sub-paths but not look-alike paths', () => {
    expect(isNavActive('/calendar', calendar)).toBe(true)
    expect(isNavActive('/calendar/2026-12', calendar)).toBe(true)
    expect(isNavActive('/calendars', calendar)).toBe(false)
  })
})
