import type { Program } from '../domain/program'
import { addDays, parseDateKey, toDateKey } from '../lib/date'
import { SAMPLE_PROGRAMS, type SampleProgram } from './samplePrograms'

/**
 * The only place screens get programs from. It reads the bundled sample data today;
 * replacing these functions with API calls would not change any screen.
 */

export const ANCHOR_KEY = 'kookminet:sample-anchor'

const isDateKey = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  toDateKey(parseDateKey(value)) === value

/**
 * The day the sample dates are counted from: the first day this browser opened the app.
 * Keeping it fixed lets deadlines really come closer day by day for the same visitor,
 * while someone visiting later still sees programs that are open.
 */
export function getSampleAnchor(today = new Date()): Date {
  try {
    const stored = window.localStorage.getItem(ANCHOR_KEY)
    if (isDateKey(stored)) return parseDateKey(stored)
    window.localStorage.setItem(ANCHOR_KEY, toDateKey(today))
  } catch {
    // Without storage the dates follow today, which is the best we can do.
  }
  return today
}

function resolve(sample: SampleProgram, anchor: Date): Program {
  const { startOffset, deadlineOffset, ...rest } = sample
  return {
    ...rest,
    applyStart: toDateKey(addDays(anchor, startOffset)),
    deadline:
      deadlineOffset === null
        ? null
        : toDateKey(addDays(anchor, deadlineOffset)),
  }
}

let cached: { anchor: string; programs: Program[] } | undefined

export function listPrograms(anchor = getSampleAnchor()): Program[] {
  const key = toDateKey(anchor)
  if (cached?.anchor !== key) {
    cached = {
      anchor: key,
      programs: SAMPLE_PROGRAMS.map((sample) => resolve(sample, anchor)),
    }
  }
  return cached.programs
}

export function getProgram(
  id: string,
  anchor = getSampleAnchor(),
): Program | undefined {
  return listPrograms(anchor).find((program) => program.id === id)
}
