/**
 * Domain types for notices (programs) and the user's eligibility profile.
 * Labels live next to the ids so every screen shows the same wording.
 */

export const CATEGORIES = [
  { id: 'scholarship', label: '장학' },
  { id: 'job', label: '취업·인턴' },
  { id: 'global', label: '국제교류' },
  { id: 'campus', label: '교내활동' },
  { id: 'academic', label: '학사·전공' },
  { id: 'korean', label: '한국어·문화' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

export const COLLEGES = [
  { id: 'humanities', label: '글로벌인문·지역대학' },
  { id: 'social', label: '사회과학대학' },
  { id: 'law', label: '법과대학' },
  { id: 'economics', label: '경상대학' },
  { id: 'business', label: '경영대학' },
  { id: 'engineering', label: '창의공과대학' },
  { id: 'software', label: '소프트웨어융합대학' },
  { id: 'automotive', label: '자동차융합대학' },
  { id: 'science', label: '과학기술대학' },
  { id: 'architecture', label: '건축대학' },
  { id: 'design', label: '조형대학' },
  { id: 'arts', label: '예술대학' },
  { id: 'sports', label: '체육대학' },
] as const

export type CollegeId = (typeof COLLEGES)[number]['id']

export const ENROLLMENT_STATUSES = [
  { id: 'enrolled', label: '재학' },
  { id: 'leave', label: '휴학' },
  { id: 'graduating', label: '졸업예정' },
] as const

export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number]['id']

export const NATIONALITIES = [
  { id: 'domestic', label: '내국인' },
  { id: 'international', label: '유학생' },
] as const

export type Nationality = (typeof NATIONALITIES)[number]['id']

export type Grade = 1 | 2 | 3 | 4

/** Conditions the app can check against the user's profile. */
export type Requirement =
  | { type: 'grade'; allowed: Grade[] }
  | { type: 'status'; allowed: EnrollmentStatus[] }
  | { type: 'gpa'; min: number }
  | { type: 'income'; max: number }
  | { type: 'nationality'; allowed: Nationality[] }
  | { type: 'college'; allowed: CollegeId[] }

export type RequirementType = Requirement['type']

export type Program = {
  id: string
  title: string
  organizer: string
  category: CategoryId
  summary: string
  description: string
  /** Local date `YYYY-MM-DD`. */
  applyStart: string
  /** Local date `YYYY-MM-DD`, or `null` when the notice closes once filled. */
  deadline: string | null
  requirements: Requirement[]
  /** Conditions the app cannot check, such as an essay review. */
  otherRequirements: string[]
}

/** What the user entered on the my page. Every field is optional. */
export type UserProfile = {
  grade?: Grade
  status?: EnrollmentStatus
  /** 0.00–4.50 */
  gpa?: number
  /** Income bracket 0–10 */
  income?: number
  nationality?: Nationality
  college?: CollegeId
}

export const GPA_MAX = 4.5
export const INCOME_MAX = 10

function labelOf<T extends { id: string; label: string }>(
  list: readonly T[],
  id: string,
) {
  return list.find((item) => item.id === id)?.label ?? id
}

export const categoryLabel = (id: CategoryId) => labelOf(CATEGORIES, id)
export const collegeLabel = (id: CollegeId) => labelOf(COLLEGES, id)
export const statusLabel = (id: EnrollmentStatus) =>
  labelOf(ENROLLMENT_STATUSES, id)
export const nationalityLabel = (id: Nationality) => labelOf(NATIONALITIES, id)
