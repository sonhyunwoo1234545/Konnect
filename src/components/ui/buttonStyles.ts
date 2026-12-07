import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed'

// Hover styles use `not-disabled:` so a disabled button does not react to the pointer.
// (`enabled:` would not match links styled with `buttonStyles()`.)
const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-navy text-white not-disabled:hover:bg-brand-navy-strong disabled:bg-gray-200 disabled:text-gray-500',
  secondary:
    'border border-gray-200 bg-white text-gray-900 not-disabled:hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-500',
  ghost:
    'text-brand-navy not-disabled:hover:bg-brand-navy-weak disabled:text-gray-500',
}

const sizes: Record<ButtonSize, string> = {
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-base',
}

/** Shared by `Button` and by links that should look like buttons. */
export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
} = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full')
}
