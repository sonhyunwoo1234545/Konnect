import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type ChipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-pressed'
> & {
  selected: boolean
}

/** A toggle button for filters. Screen readers hear its on/off state through `aria-pressed`. */
export default function Chip({
  selected,
  className,
  type = 'button',
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-500',
        selected
          ? 'border-accent bg-accent-weak font-semibold text-accent'
          : 'border-gray-200 bg-white text-gray-700 not-disabled:hover:bg-gray-100',
        className,
      )}
      {...props}
    />
  )
}
