import { useId, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string
  /** Short help shown under the field. Replaced by `error` while there is one. */
  hint?: string
  error?: string
}

/** A labeled input. Hint and error text are linked to the input for screen readers. */
export default function TextField({
  label,
  hint,
  error,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: TextFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint
  // Keep a caller's description and add ours, so neither replaces the other.
  const describedByIds =
    [describedBy, message ? messageId : undefined].filter(Boolean).join(' ') ||
    undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900">
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={error ? true : invalid}
        aria-describedby={describedByIds}
        className={cn(
          'mt-1.5 h-11 w-full rounded-xl border bg-white px-3 text-base text-gray-900 placeholder:text-gray-500',
          error ? 'border-danger' : 'border-gray-200 focus:border-brand-navy',
        )}
      />
      {message && (
        <p
          id={messageId}
          className={cn(
            'mt-1.5 text-sm',
            error ? 'text-danger' : 'text-gray-500',
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}
