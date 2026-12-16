import { Link } from 'react-router'
import { cn } from '../../lib/cn'

/** A notice card with a bookmark star. `public/favicon.svg` is the same drawing. */
function LogoMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="30"
      height="30"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="9" className="fill-accent" />
      <rect
        x="7"
        y="6.5"
        width="15"
        height="19"
        rx="3.5"
        className="fill-white"
      />
      <path
        d="M11 12h7M11 16h4"
        className="stroke-accent"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="m21.5 14.2 1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z"
        className="fill-brand-yellow stroke-accent"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Symbol and service name, linking home. */
export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Kookminet"
      className={cn(
        'inline-flex items-center gap-2 text-[21px] font-extrabold tracking-[-0.03em] text-brand-navy',
        className,
      )}
    >
      <LogoMark />
      <span aria-hidden="true">
        Kookmi<span className="text-accent">net</span>
      </span>
    </Link>
  )
}
