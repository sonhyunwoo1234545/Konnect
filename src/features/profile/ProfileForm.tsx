import { useId, useState, type ReactNode } from 'react'
import {
  COLLEGES,
  ENROLLMENT_STATUSES,
  INCOME_MAX,
  NATIONALITIES,
  type UserProfile,
} from '../../domain/program'
import { cn } from '../../lib/cn'
import { parseGpaInput, updateProfileField } from '../../stores/profileStore'

const NOT_SET = ''

type Option = { value: string; label: string }

const GRADE_OPTIONS: Option[] = [1, 2, 3, 4].map((grade) => ({
  value: String(grade),
  label: `${grade}학년`,
}))
const INCOME_OPTIONS: Option[] = Array.from(
  { length: INCOME_MAX + 1 },
  (_, bracket) => ({ value: String(bracket), label: `${bracket}분위` }),
)
const toOptions = (list: readonly { id: string; label: string }[]) =>
  list.map((item) => ({ value: item.id, label: item.label }))

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-0">
      <h2 className="mb-2 px-1 text-sm font-bold text-gray-900">{title}</h2>
      <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200">
        {children}
      </div>
    </section>
  )
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      className="pointer-events-none absolute right-4 fill-none stroke-gray-400 stroke-2"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function SelectRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="relative flex items-center justify-between gap-3 px-4">
      <label
        htmlFor={id}
        className="shrink-0 py-3.5 text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'min-w-0 flex-1 cursor-pointer appearance-none bg-transparent py-3.5 pr-6 text-right text-sm [text-align-last:right]',
          value === NOT_SET
            ? 'font-medium text-gray-500'
            : 'font-semibold text-gray-900',
        )}
      >
        <option value={NOT_SET}>입력 안 함</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  )
}

function GpaRow({ value }: { value: number | undefined }) {
  const id = useId()
  const errorId = `${id}-error`
  const format = (gpa: number | undefined) =>
    gpa === undefined ? '' : gpa.toFixed(2)
  const [text, setText] = useState(format(value))
  const [invalid, setInvalid] = useState(false)

  // Follow changes made elsewhere (cleared on this page, another tab), but not the user's own
  // typing: "3.8" and the saved 3.8 already agree, so the field is left as typed.
  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    if (parseGpaInput(text) !== value) {
      setText(format(value))
      setInvalid(false)
    }
  }

  function change(next: string) {
    setText(next)
    const parsed = parseGpaInput(next)
    if (parsed === null) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    updateProfileField('gpa', parsed)
  }

  return (
    <div className="px-4">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="shrink-0 py-3.5 text-sm font-medium text-gray-700"
        >
          평균 학점
        </label>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          onChange={(event) => change(event.target.value)}
          placeholder="예: 3.80"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent py-3.5 text-right text-sm font-semibold text-gray-900 placeholder:font-medium placeholder:text-gray-500"
        />
      </div>
      {invalid && (
        <p id={errorId} className="pb-3 text-right text-sm text-danger">
          0.00부터 4.50까지, 소수 둘째 자리까지 적어 주세요
        </p>
      )}
    </div>
  )
}

/**
 * The six conditions used for eligibility. Every change is saved right away;
 * choosing "입력 안 함" removes the value.
 */
export default function ProfileForm({ profile }: { profile: UserProfile }) {
  const set = <K extends keyof UserProfile>(
    field: K,
    raw: string,
    convert: (raw: string) => UserProfile[K],
  ) => updateProfileField(field, raw === NOT_SET ? undefined : convert(raw))

  return (
    <div>
      <Group title="학적">
        <SelectRow
          label="학년"
          value={profile.grade === undefined ? NOT_SET : String(profile.grade)}
          options={GRADE_OPTIONS}
          onChange={(raw) =>
            set('grade', raw, (v) => Number(v) as UserProfile['grade'])
          }
        />
        <SelectRow
          label="학적 상태"
          value={profile.status ?? NOT_SET}
          options={toOptions(ENROLLMENT_STATUSES)}
          onChange={(raw) =>
            set('status', raw, (v) => v as UserProfile['status'])
          }
        />
        <SelectRow
          label="단과대학"
          value={profile.college ?? NOT_SET}
          options={toOptions(COLLEGES)}
          onChange={(raw) =>
            set('college', raw, (v) => v as UserProfile['college'])
          }
        />
        <SelectRow
          label="내국인/유학생"
          value={profile.nationality ?? NOT_SET}
          options={toOptions(NATIONALITIES)}
          onChange={(raw) =>
            set('nationality', raw, (v) => v as UserProfile['nationality'])
          }
        />
      </Group>
      <Group title="성적">
        <GpaRow value={profile.gpa} />
      </Group>
      <Group title="장학">
        <SelectRow
          label="소득분위"
          value={
            profile.income === undefined ? NOT_SET : String(profile.income)
          }
          options={INCOME_OPTIONS}
          onChange={(raw) => set('income', raw, Number)}
        />
      </Group>
    </div>
  )
}
