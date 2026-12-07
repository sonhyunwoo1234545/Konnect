import { Link, Outlet, useLocation } from 'react-router'
import { isNavActive, NAV_ITEMS } from './navItems'

/**
 * Shared responsive frame.
 * - Mobile: header with the logo, and a tab bar fixed to the bottom.
 * - PC (md and up): the same tabs move into the header; the bottom bar is hidden.
 */
export default function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 md:h-16 md:px-8">
          <Link to="/" className="text-lg font-bold text-brand-navy md:text-xl">
            Kookminet
          </Link>
          <nav aria-label="주요 메뉴" className="hidden md:block">
            <ul className="flex gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item)
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`block rounded-lg px-4 py-2 text-sm font-medium ${
                        active
                          ? 'bg-brand-navy-weak text-brand-navy'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 md:px-8 md:py-10">
        <Outlet />
      </main>

      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-16 grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item)
            const Icon = item.icon
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 text-xs font-medium ${
                    active ? 'text-brand-navy' : 'text-gray-500'
                  }`}
                >
                  <Icon />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
