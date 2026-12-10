import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createLocalStore } from './localStore'

const parseNumber = (raw: unknown) => (typeof raw === 'number' ? raw : 0)

afterEach(() => {
  window.localStorage.clear()
  vi.restoreAllMocks()
})

describe('createLocalStore', () => {
  it('returns the fallback when nothing is stored', () => {
    const store = createLocalStore('test:empty', parseNumber, 0)
    expect(store.read()).toBe(0)
  })

  it('writes JSON to LocalStorage and reads it back', () => {
    const store = createLocalStore('test:write', parseNumber, 0)
    store.write(3)
    expect(window.localStorage.getItem('test:write')).toBe('3')
    store.resetCache()
    expect(store.read()).toBe(3)
  })

  it('falls back on broken JSON instead of throwing', () => {
    window.localStorage.setItem('test:broken', '{not json')
    const store = createLocalStore('test:broken', parseNumber, 0)
    expect(store.read()).toBe(0)
  })

  it('passes stored data through the parser', () => {
    window.localStorage.setItem('test:parse', '"text"')
    const store = createLocalStore('test:parse', parseNumber, 0)
    expect(store.read()).toBe(0)
  })

  it('keeps working in memory when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const store = createLocalStore('test:quota', parseNumber, 0)
    expect(() => store.write(5)).not.toThrow()
    expect(store.read()).toBe(5)
  })

  it('keeps an unsaved value when another tab changes or clears storage', () => {
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementationOnce(() => {
        throw new Error('quota')
      })
    const store = createLocalStore('test:unsaved', parseNumber, 0)
    store.write(6)
    setItem.mockRestore()
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'test:unsaved' }))
    expect(store.read()).toBe(6)
  })

  it('follows other tabs again once a write succeeds', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('quota')
    })
    const store = createLocalStore('test:recovered', parseNumber, 0)
    store.write(6)
    store.write(7)
    window.localStorage.setItem('test:recovered', '8')
    window.dispatchEvent(new StorageEvent('storage', { key: 'test:recovered' }))
    expect(store.read()).toBe(8)
  })

  it('updates subscribed components on write', () => {
    const store = createLocalStore('test:hook', parseNumber, 0)
    const { result } = renderHook(() => store.useValue())
    expect(result.current).toBe(0)
    act(() => store.write(7))
    expect(result.current).toBe(7)
  })

  it('drops its cache when another tab changes the value while nothing is subscribed', () => {
    const store = createLocalStore('test:unsubscribed', parseNumber, 0)
    const { unmount } = renderHook(() => store.useValue())
    store.write(1)
    unmount()
    window.localStorage.setItem('test:unsubscribed', '4')
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'test:unsubscribed' }),
    )
    expect(store.read()).toBe(4)
  })

  it('ignores storage events for other keys', () => {
    const store = createLocalStore('test:mine', parseNumber, 0)
    store.write(2)
    window.localStorage.setItem('test:mine', '8')
    window.dispatchEvent(new StorageEvent('storage', { key: 'test:other' }))
    expect(store.read()).toBe(2)
  })

  it('picks up a change made in another tab', () => {
    const store = createLocalStore('test:tab', parseNumber, 0)
    const { result } = renderHook(() => store.useValue())
    act(() => {
      window.localStorage.setItem('test:tab', '9')
      window.dispatchEvent(new StorageEvent('storage', { key: 'test:tab' }))
    })
    expect(result.current).toBe(9)
  })
})
