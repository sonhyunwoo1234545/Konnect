import { useEffect, useState } from 'react'
import { toDateKey } from './date'

function msUntilNextDay(now: Date) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return next.getTime() - now.getTime()
}

/**
 * Today's date key (`YYYY-MM-DD`) that updates itself at midnight and when the page comes back
 * into view, so D-day labels stay right on a screen left open overnight.
 */
export function useToday() {
  const [today, setToday] = useState(() => toDateKey(new Date()))

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const refresh = () => setToday(toDateKey(new Date()))
    const schedule = () => {
      timer = setTimeout(
        () => {
          refresh()
          schedule()
        },
        msUntilNextDay(new Date()) + 1000,
      )
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    schedule()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return today
}
