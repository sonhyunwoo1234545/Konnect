import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type BadgeTone = 'accent' | 'success' | 'danger' | 'warning' | 'neutral'

const tones: Record<BadgeTone, string> = {
  accent: 'bg-accent-weak text-accent',
  success: 'bg-success-weak text-success',
  danger: 'bg-danger-weak text-danger',
  warning: 'bg-warning-weak text-warning',
  neutral: 'bg-gray-100 text-gray-700',
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }

/**
 * A small read-only label, such as an eligibility result or a category.
 * The text carries the meaning; the color only reinforces it.
 */
export default function Badge({
  tone = 'neutral',
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-[18px] font-bold whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
