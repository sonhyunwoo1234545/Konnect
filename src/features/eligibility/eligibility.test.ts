import { describe, expect, it } from 'vitest'
import type { Program, Requirement, UserProfile } from '../../domain/program'
import {
  describeRequirement,
  evaluateEligibility,
  REQUIREMENT_LABELS,
} from './eligibility'

function program(
  requirements: Requirement[],
  otherRequirements: string[] = [],
): Program {
  return {
    id: 'p',
    title: '공고',
    organizer: '학생지원팀',
    category: 'scholarship',
    summary: '',
    description: '',
    applyStart: '2026-12-01',
    deadline: '2026-12-20',
    requirements,
    otherRequirements,
  }
}

const MERIT = program([
  { type: 'grade', allowed: [2, 3, 4] },
  { type: 'status', allowed: ['enrolled'] },
  { type: 'gpa', min: 3.5 },
])

const FULL: UserProfile = {
  grade: 3,
  status: 'enrolled',
  gpa: 3.8,
  income: 5,
  nationality: 'domestic',
  college: 'business',
}

describe('evaluateEligibility', () => {
  it('is eligible when every condition passes', () => {
    const result = evaluateEligibility(MERIT, FULL)
    expect(result.status).toBe('eligible')
    expect(result.checks.map((check) => check.result)).toEqual([
      'pass',
      'pass',
      'pass',
    ])
  })

  it('is ineligible when one condition fails, even with missing info', () => {
    const result = evaluateEligibility(MERIT, { grade: 1 })
    expect(result.status).toBe('ineligible')
    expect(result.checks.map((check) => check.result)).toEqual([
      'fail',
      'missing',
      'missing',
    ])
  })

  it('needs info when nothing fails but something is missing', () => {
    expect(evaluateEligibility(MERIT, { grade: 2 }).status).toBe('needs-info')
    expect(evaluateEligibility(MERIT, {}).status).toBe('needs-info')
  })

  it('asks to check the notice when only unchecked conditions remain', () => {
    const withInterview = program(MERIT.requirements, ['면접'])
    const result = evaluateEligibility(withInterview, FULL)
    expect(result.status).toBe('check-notice')
    expect(result.otherRequirements).toEqual(['면접'])
  })

  it('treats a program without any condition as eligible for everyone', () => {
    expect(evaluateEligibility(program([]), {}).status).toBe('eligible')
  })

  it('accepts a GPA exactly at the minimum', () => {
    expect(
      evaluateEligibility(program([{ type: 'gpa', min: 3.5 }]), { gpa: 3.5 })
        .status,
    ).toBe('eligible')
    expect(
      evaluateEligibility(program([{ type: 'gpa', min: 3.5 }]), { gpa: 3.49 })
        .status,
    ).toBe('ineligible')
  })

  it('accepts an income bracket exactly at the maximum, including 0', () => {
    const need = program([{ type: 'income', max: 4 }])
    expect(evaluateEligibility(need, { income: 4 }).status).toBe('eligible')
    expect(evaluateEligibility(need, { income: 0 }).status).toBe('eligible')
    expect(evaluateEligibility(need, { income: 5 }).status).toBe('ineligible')
  })

  it.each([
    [{ type: 'status', allowed: ['leave'] }, 'ineligible'],
    [{ type: 'nationality', allowed: ['international'] }, 'ineligible'],
    [{ type: 'college', allowed: ['business', 'economics'] }, 'eligible'],
    [{ type: 'college', allowed: ['design'] }, 'ineligible'],
  ] as [Requirement, string][])(
    'checks %j against the profile',
    (requirement, status) => {
      expect(evaluateEligibility(program([requirement]), FULL).status).toBe(
        status,
      )
    },
  )

  it('shows what the user entered next to each condition', () => {
    const [grade, status, gpa] = evaluateEligibility(MERIT, {
      grade: 3,
      gpa: 3.8,
    }).checks
    expect(grade).toMatchObject({ condition: '2~4학년', userValue: '3학년' })
    expect(status).toMatchObject({ condition: '재학', userValue: null })
    expect(gpa).toMatchObject({
      condition: '평균 학점 3.5 이상',
      userValue: '3.80',
    })
  })
})

describe('REQUIREMENT_LABELS', () => {
  it('names every condition type with the field name used on the my page', () => {
    expect(Object.values(REQUIREMENT_LABELS)).toEqual([
      '학년',
      '학적 상태',
      '평균 학점',
      '소득분위',
      '내국인/유학생',
      '단과대학',
    ])
  })
})

describe('describeRequirement', () => {
  it.each([
    [{ type: 'grade', allowed: [1] }, '1학년'],
    [{ type: 'grade', allowed: [3, 4] }, '3·4학년'],
    [{ type: 'grade', allowed: [4, 2, 3] }, '2~4학년'],
    [{ type: 'grade', allowed: [1, 3] }, '1·3학년'],
    [{ type: 'status', allowed: ['enrolled', 'graduating'] }, '재학·졸업예정'],
    [{ type: 'gpa', min: 3 }, '평균 학점 3.0 이상'],
    [{ type: 'income', max: 4 }, '소득분위 4분위 이하'],
    [{ type: 'nationality', allowed: ['international'] }, '유학생'],
    [
      { type: 'college', allowed: ['engineering', 'software'] },
      '창의공과대학·소프트웨어융합대학',
    ],
  ] as [Requirement, string][])('%j → %s', (requirement, text) => {
    expect(describeRequirement(requirement)).toBe(text)
  })
})
