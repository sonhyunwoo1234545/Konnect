import { Link, Outlet } from 'react-router'

/**
 * Shared responsive frame: full width on mobile, a centered column on wider screens.
 * The max width is a placeholder until the design is decided.
 */
export default function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center px-4 md:px-8">
          <Link to="/" className="text-lg font-bold text-brand-navy">
            Kookminet
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8 md:py-10">
        <Outlet />
      </main>
    </div>
  )
}
