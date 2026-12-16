import { Link, Outlet, useLocation } from 'react-router'
import { cn } from '../../lib/cn'
import { isNavActive, NAV_ITEMS } from './navItems'

function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn('text-xl font-extrabold text-brand-navy', className)}
    >
      Kookminet
    </Link>
  )
}

/** Detail pages bring their own back button and bottom actions, so the mobile bars step aside. */
const isDetailPage = (pathname: string) => pathname.startsWith('/programs/')

/**
 * Shared responsive frame.
 * - PC (lg and up): a fixed sidebar with the menu; content in a centered column.
 * - Mobile and tablet: a top bar with the logo and a floating tab bar at the bottom
 *   (both hidden on detail pages).
 */
export default function AppLayout() {
  const { pathname } = useLocation()
  const detail = isDetailPage(pathname)

  return (
    <div className="min-h-dvh bg-white">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col gap-7 border-r border-gray-200 bg-white px-4 py-6 lg:flex">
        <Logo className="px-3.5 text-2xl" />
        <nav aria-label="주요 메뉴">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item)
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-3 text-base',
                      active
                        ? 'bg-gray-100 font-bold text-gray-900'
                        : 'font-medium text-gray-700 hover:bg-gray-100',
                    )}
                  >
                    <Icon />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </aside>

      {!detail && (
        <header className="sticky top-0 z-20 flex h-14 items-center bg-white px-5 lg:hidden">
          <Logo />
        </header>
      )}

      <div className="lg:pl-60">
        <main
          className={cn(
            'mx-auto w-full max-w-[600px] px-5 lg:pt-8 lg:pb-12',
            detail ? 'pt-2 pb-8' : 'pt-2 pb-32',
          )}
        >
          <Outlet />
        </main>
      </div>

      {!detail && (
        <nav
          aria-label="하단 메뉴"
          className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[400px] rounded-3xl border border-gray-200 bg-white p-1.5 shadow-[0_6px_24px_rgba(25,31,40,0.08)] lg:hidden"
        >
          <ul className="flex gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item)
              const Icon = item.icon
              return (
                <li key={item.to} className="flex-1">
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-14 flex-col items-center justify-center gap-0.5 rounded-[18px] text-xs',
                      active
                        ? 'bg-gray-100 font-bold text-gray-900'
                        : 'font-medium text-gray-500',
                    )}
                  >
                    <Icon />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </div>
  )
}
