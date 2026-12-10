import { describe, expect, it } from 'vitest'
import {
  CATEGORIES,
  COLLEGES,
  ENROLLMENT_STATUSES,
  GPA_MAX,
  INCOME_MAX,
  NATIONALITIES,
} from '../domain/program'
import { getProgram, listPrograms } from './programRepository'
import { SAMPLE_PROGRAMS } from './samplePrograms'

const TODAY = new Date(2026, 11, 11)

describe('programRepository', () => {
  it('turns date offsets into dates relative to today', () => {
    const program = getProgram('scholarship-merit', TODAY)
    expect(program?.applyStart).toBe('2026-12-04')
    expect(program?.deadline).toBe('2026-12-16')
  })

  it('keeps "closes when filled" programs without a deadline', () => {
    expect(getProgram('job-mentoring', TODAY)?.deadline).toBeNull()
  })

  it('moves the dates when the day changes', () => {
    const next = getProgram('scholarship-merit', new Date(2026, 11, 12))
    expect(next?.deadline).toBe('2026-12-17')
  })

  it('returns undefined for an unknown id', () => {
    expect(getProgram('nope', TODAY)).toBeUndefined()
  })

  it('keeps conditions the profile cannot check, such as team size', () => {
    expect(
      getProgram('campus-sports-league', TODAY)?.otherRequirements,
    ).toContain('팀당 7~10명으로 신청')
  })

  it('does not expose the offset fields', () => {
    expect(listPrograms(TODAY)[0]).not.toHaveProperty('deadlineOffset')
  })
})

describe('sample data', () => {
  const ids = (list: readonly { id: string }[]) => list.map((item) => item.id)

  it('has unique ids', () => {
    const all = SAMPLE_PROGRAMS.map((program) => program.id)
    expect(new Set(all).size).toBe(all.length)
  })

  it('covers every category', () => {
    const used = new Set(SAMPLE_PROGRAMS.map((program) => program.category))
    expect([...used].sort()).toEqual(ids(CATEGORIES).sort())
  })

  it('includes open, closing-today, closed and no-deadline programs', () => {
    const offsets = SAMPLE_PROGRAMS.map((program) => program.deadlineOffset)
    expect(offsets).toContain(0)
    expect(offsets).toContain(null)
    expect(offsets.some((offset) => offset !== null && offset < 0)).toBe(true)
    expect(offsets.some((offset) => offset !== null && offset > 0)).toBe(true)
  })

  it('only uses valid requirement values', () => {
    for (const program of SAMPLE_PROGRAMS) {
      expect(program.startOffset).toBeLessThanOrEqual(
        program.deadlineOffset ?? Infinity,
      )
      for (const requirement of program.requirements) {
        switch (requirement.type) {
          case 'grade':
            expect(requirement.allowed.length).toBeGreaterThan(0)
            break
          case 'status':
            for (const value of requirement.allowed)
              expect(ids(ENROLLMENT_STATUSES)).toContain(value)
            break
          case 'gpa':
            expect(requirement.min).toBeGreaterThan(0)
            expect(requirement.min).toBeLessThanOrEqual(GPA_MAX)
            break
          case 'income':
            expect(requirement.max).toBeGreaterThanOrEqual(0)
            expect(requirement.max).toBeLessThanOrEqual(INCOME_MAX)
            break
          case 'nationality':
            for (const value of requirement.allowed)
              expect(ids(NATIONALITIES)).toContain(value)
            break
          case 'college':
            for (const value of requirement.allowed)
              expect(ids(COLLEGES)).toContain(value)
            break
        }
      }
    }
  })
})
