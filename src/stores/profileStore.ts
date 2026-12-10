import {
  COLLEGES,
  ENROLLMENT_STATUSES,
  GPA_MAX,
  INCOME_MAX,
  NATIONALITIES,
  type CollegeId,
  type EnrollmentStatus,
  type Grade,
  type Nationality,
  type UserProfile,
} from '../domain/program'
import { createLocalStore } from '../lib/localStore'

const EMPTY_PROFILE: UserProfile = {}

const isOneOf = <T extends string>(
  list: readonly { id: T }[],
  value: unknown,
): value is T => list.some((item) => item.id === value)

const isNumberIn = (value: unknown, min: number, max: number) =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max

/** Keeps only valid fields, so an edited or outdated value never breaks a screen. */
export function parseProfile(raw: unknown): UserProfile {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return EMPTY_PROFILE
  }
  const data = raw as Record<string, unknown>
  const profile: UserProfile = {}
  if ([1, 2, 3, 4].includes(data.grade as number))
    profile.grade = data.grade as Grade
  if (isOneOf<EnrollmentStatus>(ENROLLMENT_STATUSES, data.status))
    profile.status = data.status
  if (isNumberIn(data.gpa, 0, GPA_MAX)) profile.gpa = data.gpa as number
  if (isNumberIn(data.income, 0, INCOME_MAX) && Number.isInteger(data.income))
    profile.income = data.income as number
  if (isOneOf<Nationality>(NATIONALITIES, data.nationality))
    profile.nationality = data.nationality
  if (isOneOf<CollegeId>(COLLEGES, data.college)) profile.college = data.college
  return profile
}

export const profileStore = createLocalStore(
  'kookminet:profile',
  parseProfile,
  EMPTY_PROFILE,
)

export function useProfile() {
  return profileStore.useValue()
}

export function saveProfile(profile: UserProfile) {
  profileStore.write(parseProfile(profile))
}

export function hasAnyProfileField(profile: UserProfile) {
  return Object.keys(profile).length > 0
}
