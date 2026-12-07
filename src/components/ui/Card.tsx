import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/** White surface on the gray page background, used for notices and form sections. */
export default function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-gray-200 bg-white p-4 md:p-5',
        className,
      )}
      {...props}
    />
  )
}
