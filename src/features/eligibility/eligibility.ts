import type { BadgeTone } from '../../components/ui/Badge'
import {
  collegeLabel,
  nationalityLabel,
  statusLabel,
  type Grade,
  type Program,
  type Requirement,
  type UserProfile,
} from '../../domain/program'

export type CheckResult = 'pass' | 'fail' | 'missing'

export type RequirementCheck = {
  requirement: Requirement
  /** What the notice asks for, e.g. "평균 학점 3.5 이상". */
  condition: string
  /** What the user entered, or `null` when it is missing. */
  userValue: string | null
  result: CheckResult
}

export type EligibilityStatus =
  'eligible' | 'ineligible' | 'needs-info' | 'check-notice'

export type Eligibility = {
  status: EligibilityStatus
  checks: RequirementCheck[]
  /** Conditions the app cannot check, shown as-is. */
  otherRequirements: string[]
}

export const ELIGIBILITY_META: Record<
  EligibilityStatus,
  { label: string; tone: BadgeTone; description: string }
> = {
  eligible: {
    label: '지원 가능',
    tone: 'success',
    description: '입력한 정보로 모든 지원 조건을 충족해요.',
  },
  ineligible: {
    label: '지원 불가',
    tone: 'neutral',
    description: '충족하지 못하는 조건이 있어요.',
  },
  'needs-info': {
    label: '정보 입력 필요',
    tone: 'warning',
    description: '판정에 필요한 정보를 아직 입력하지 않았어요.',
  },
  'check-notice': {
    label: '원문 확인 필요',
    tone: 'accent',
    description:
      '확인할 수 있는 조건은 모두 충족해요. 나머지 조건은 공고에서 확인해 주세요.',
  },
}

/** "2~4학년", "1·3학년" */
function formatGrades(grades: Grade[]) {
  const sorted = [...grades].sort((a, b) => a - b)
  const consecutive = sorted.every(
    (grade, index) => index === 0 || grade === sorted[index - 1] + 1,
  )
  if (sorted.length > 2 && consecutive) {
    return `${sorted[0]}~${sorted.at(-1)}학년`
  }
  return `${sorted.join('·')}학년`
}

/** Name of each kind of condition, e.g. for a row label on the detail page. */
export const REQUIREMENT_LABELS: Record<Requirement['type'], string> = {
  grade: '학년',
  status: '학적 상태',
  gpa: '평균 학점',
  income: '소득분위',
  nationality: '내국인/유학생',
  college: '단과대학',
}

export function describeRequirement(requirement: Requirement): string {
  switch (requirement.type) {
    case 'grade':
      return formatGrades(requirement.allowed)
    case 'status':
      return requirement.allowed.map(statusLabel).join('·')
    case 'gpa':
      return `평균 학점 ${requirement.min.toFixed(1)} 이상`
    case 'income':
      return `소득분위 ${requirement.max}분위 이하`
    case 'nationality':
      return requirement.allowed.map(nationalityLabel).join('·')
    case 'college':
      return requirement.allowed.map(collegeLabel).join('·')
  }
}

function checkRequirement(
  requirement: Requirement,
  profile: UserProfile,
): Pick<RequirementCheck, 'userValue' | 'result'> {
  const judge = (value: unknown, ok: boolean, shown: string) =>
    value === undefined
      ? { userValue: null, result: 'missing' as const }
      : { userValue: shown, result: ok ? ('pass' as const) : ('fail' as const) }

  switch (requirement.type) {
    case 'grade':
      return judge(
        profile.grade,
        profile.grade !== undefined &&
          requirement.allowed.includes(profile.grade),
        `${profile.grade}학년`,
      )
    case 'status':
      return judge(
        profile.status,
        profile.status !== undefined &&
          requirement.allowed.includes(profile.status),
        profile.status ? statusLabel(profile.status) : '',
      )
    case 'gpa':
      return judge(
        profile.gpa,
        profile.gpa !== undefined && profile.gpa >= requirement.min,
        `${profile.gpa?.toFixed(2)}`,
      )
    case 'income':
      return judge(
        profile.income,
        profile.income !== undefined && profile.income <= requirement.max,
        `${profile.income}분위`,
      )
    case 'nationality':
      return judge(
        profile.nationality,
        profile.nationality !== undefined &&
          requirement.allowed.includes(profile.nationality),
        profile.nationality ? nationalityLabel(profile.nationality) : '',
      )
    case 'college':
      return judge(
        profile.college,
        profile.college !== undefined &&
          requirement.allowed.includes(profile.college),
        profile.college ? collegeLabel(profile.college) : '',
      )
  }
}

/**
 * Order of precedence: any failed condition → 지원 불가; otherwise any missing information →
 * 정보 입력 필요; otherwise conditions the app cannot check → 원문 확인 필요; otherwise 지원 가능.
 */
export function evaluateEligibility(
  program: Program,
  profile: UserProfile,
): Eligibility {
  const checks = program.requirements.map((requirement) => ({
    requirement,
    condition: describeRequirement(requirement),
    ...checkRequirement(requirement, profile),
  }))

  let status: EligibilityStatus = 'eligible'
  if (checks.some((check) => check.result === 'fail')) status = 'ineligible'
  else if (checks.some((check) => check.result === 'missing'))
    status = 'needs-info'
  else if (program.otherRequirements.length > 0) status = 'check-notice'

  return { status, checks, otherRequirements: program.otherRequirements }
}
