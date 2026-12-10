import type { Program } from '../domain/program'
import { addDays, toDateKey } from '../lib/date'
import { SAMPLE_PROGRAMS, type SampleProgram } from './samplePrograms'

/**
 * The only place screens get programs from. It reads the bundled sample data today;
 * replacing these functions with API calls would not change any screen.
 */

function resolve(sample: SampleProgram, today: Date): Program {
  const { startOffset, deadlineOffset, ...rest } = sample
  return {
    ...rest,
    applyStart: toDateKey(addDays(today, startOffset)),
    deadline:
      deadlineOffset === null
        ? null
        : toDateKey(addDays(today, deadlineOffset)),
  }
}

let cached: { day: string; programs: Program[] } | undefined

export function listPrograms(today = new Date()): Program[] {
  const day = toDateKey(today)
  if (cached?.day !== day) {
    cached = {
      day,
      programs: SAMPLE_PROGRAMS.map((sample) => resolve(sample, today)),
    }
  }
  return cached.programs
}

export function getProgram(
  id: string,
  today = new Date(),
): Program | undefined {
  return listPrograms(today).find((program) => program.id === id)
}
