import { useSyncExternalStore } from 'react'

/**
 * A value kept in LocalStorage that React components can subscribe to.
 * - `parse` validates whatever was stored; broken or old data falls back instead of crashing.
 * - Changes from another tab arrive through the `storage` event.
 * - If storage is unavailable (private mode, quota), the value still works for this session.
 */
export function createLocalStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  fallback: T,
) {
  let cache: { value: T } | undefined
  // True while the latest value exists only in memory because storage refused the write.
  let unsaved = false
  const listeners = new Set<() => void>()

  // Listen for other tabs for the whole lifetime of the store, not only while a component is
  // subscribed: otherwise a change made while nobody was listening would leave a stale cache.
  // An unsaved in-memory value is kept, since dropping it would lose the user's change.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (!unsaved && (event.key === key || event.key === null)) {
        cache = undefined
        listeners.forEach((listener) => listener())
      }
    })
  }

  function read(): T {
    if (!cache) {
      let value = fallback
      try {
        const raw = window.localStorage.getItem(key)
        if (raw !== null) value = parse(JSON.parse(raw))
      } catch {
        value = fallback
      }
      cache = { value }
    }
    return cache.value
  }

  function write(value: T) {
    cache = { value }
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
      unsaved = false
    } catch {
      // Keep the in-memory value when storage is not writable.
      unsaved = true
    }
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  function useValue() {
    return useSyncExternalStore(subscribe, read, () => fallback)
  }

  /** Forget the cached value so the next read comes from storage. For tests. */
  function resetCache() {
    cache = undefined
    unsaved = false
  }

  return { key, read, write, subscribe, useValue, resetCache }
}
