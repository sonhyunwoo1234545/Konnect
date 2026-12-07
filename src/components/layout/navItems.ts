import type { ComponentType, SVGProps } from 'react'
import { CalendarIcon, HomeIcon, UserIcon } from '../icons/NavIcons'

export type NavItem = {
  to: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Extra path prefixes that belong to this tab, such as a detail page under home. */
  matches?: string[]
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '홈', icon: HomeIcon, matches: ['/programs'] },
  { to: '/calendar', label: '달력', icon: CalendarIcon },
  { to: '/me', label: '마이', icon: UserIcon },
]

function isUnder(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`)
}

export function isNavActive(pathname: string, item: NavItem) {
  if (item.to === '/' ? pathname === '/' : isUnder(pathname, item.to)) {
    return true
  }
  return (item.matches ?? []).some((base) => isUnder(pathname, base))
}
