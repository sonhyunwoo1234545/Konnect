import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  bookmarkStore,
  parseBookmarks,
  toggleBookmark,
  useBookmarks,
} from './bookmarkStore'
import {
  clearProfile,
  hasAnyProfileField,
  parseGpaInput,
  parseProfile,
  profileStore,
  saveProfile,
  updateProfileField,
  useProfile,
} from './profileStore'

afterEach(() => {
  window.localStorage.clear()
  profileStore.resetCache()
  bookmarkStore.resetCache()
})

describe('parseProfile', () => {
  it('keeps valid fields', () => {
    const profile = {
      grade: 3,
      status: 'enrolled',
      gpa: 3.8,
      income: 5,
      nationality: 'domestic',
      college: 'business',
    }
    expect(parseProfile(profile)).toEqual(profile)
  })

  it('drops fields that are out of range or unknown', () => {
    expect(
      parseProfile({
        grade: 5,
        status: 'dropped',
        gpa: 4.6,
        income: 3.5,
        nationality: 'mars',
        college: 'unknown',
        name: '홍길동',
      }),
    ).toEqual({})
  })

  it('accepts the boundary values', () => {
    expect(parseProfile({ gpa: 0, income: 0 })).toEqual({ gpa: 0, income: 0 })
    expect(parseProfile({ gpa: 4.5, income: 10 })).toEqual({
      gpa: 4.5,
      income: 10,
    })
  })

  it.each([null, 'text', 3, ['grade']])('returns empty for %j', (raw) => {
    expect(parseProfile(raw)).toEqual({})
  })
})

describe('profile store', () => {
  it('saves only valid fields and notifies components', () => {
    const { result } = renderHook(() => useProfile())
    expect(hasAnyProfileField(result.current)).toBe(false)
    act(() => saveProfile({ grade: 2, gpa: 9 }))
    expect(result.current).toEqual({ grade: 2 })
    expect(hasAnyProfileField(result.current)).toBe(true)
  })

  it('restores the saved profile after a reload', () => {
    saveProfile({ status: 'leave' })
    profileStore.resetCache()
    expect(profileStore.read()).toEqual({ status: 'leave' })
  })
})

describe('bookmarks', () => {
  it('cleans stored data', () => {
    expect(parseBookmarks(['a', 'a', 3, 'b'])).toEqual(['a', 'b'])
    expect(parseBookmarks({ a: 1 })).toEqual([])
  })

  it('toggles an id on and off', () => {
    const { result } = renderHook(() => useBookmarks())
    act(() => {
      expect(toggleBookmark('p1')).toBe(true)
    })
    expect(result.current).toEqual(['p1'])
    act(() => {
      expect(toggleBookmark('p1')).toBe(false)
    })
    expect(result.current).toEqual([])
  })

  it('keeps the order bookmarks were added in', () => {
    toggleBookmark('p2')
    toggleBookmark('p1')
    bookmarkStore.resetCache()
    expect(bookmarkStore.read()).toEqual(['p2', 'p1'])
  })
})

describe('profile field helpers', () => {
  it('sets and removes one field without touching the others', () => {
    saveProfile({ grade: 2, gpa: 3.1 })
    updateProfileField('grade', 3)
    expect(profileStore.read()).toEqual({ grade: 3, gpa: 3.1 })
    updateProfileField('gpa', undefined)
    expect(profileStore.read()).toEqual({ grade: 3 })
  })

  it('clears every field', () => {
    saveProfile({ grade: 2, status: 'enrolled' })
    clearProfile()
    expect(profileStore.read()).toEqual({})
    expect(hasAnyProfileField(profileStore.read())).toBe(false)
  })
})

describe('parseGpaInput', () => {
  it.each([
    ['', undefined],
    ['  ', undefined],
    ['3', 3],
    ['3.8', 3.8],
    ['4.50', 4.5],
    ['0.00', 0],
    ['4.51', null],
    ['5', null],
    ['3.875', null],
    ['-1', null],
    ['abc', null],
    ['3.', null],
  ])('"%s" → %s', (text, expected) => {
    expect(parseGpaInput(text)).toBe(expected)
  })
})
