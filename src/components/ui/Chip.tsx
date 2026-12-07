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
        'inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors',
        selected
          ? 'border-brand-navy bg-brand-navy text-white'
          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-100',
        className,
      )}
      {...props}
    />
  )
}
