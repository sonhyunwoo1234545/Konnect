import { useState } from 'react'
import { Link } from 'react-router'
import { listPrograms } from '../data/programRepository'
import { evaluateEligibility } from '../features/eligibility/eligibility'
import CategoryBadge from '../features/programs/CategoryBadge'
import { getDeadlineInfo } from '../features/programs/deadline'
import ProfileForm from '../features/profile/ProfileForm'
import { cn } from '../lib/cn'
import { useToday } from '../lib/useToday'
import { useBookmarks } from '../stores/bookmarkStore'
import {
  clearProfile,
  hasAnyProfileField,
  useProfile,
} from '../stores/profileStore'

function SummaryLink({
  to,
  label,
  count,
}: {
  to: string
  label: string
  count: number | null
}) {
  return (
    <Link
      to={to}
      className="flex-1 rounded-2xl bg-gray-100 px-4 py-3.5 hover:bg-gray-200"
    >
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <span className="mt-0.5 block text-xl font-extrabold text-gray-900">
        {count === null ? '–' : `${count}개`}
      </span>
    </Link>
  )
}

export default function MyPage() {
  const profile = useProfile()
  const bookmarks = useBookmarks()
  const today = useToday()
  const hasProfile = hasAnyProfileField(profile)
  // Bumped on reset so the form remounts and also drops unsaved input and error messages.
  const [formKey, setFormKey] = useState(0)
  const programs = listPrograms()
  const eligibleCount = programs.filter(
    (program) => evaluateEligibility(program, profile).status === 'eligible',
  ).length
  const saved = bookmarks
    .map((id) => programs.find((program) => program.id === id))
    .filter((program) => program !== undefined)

  function reset() {
    if (window.confirm('입력한 조건을 모두 지울까요?')) {
      clearProfile()
      setFormKey((key) => key + 1)
    }
  }

  return (
    <section>
      <h1 className="text-[22px] font-extrabold">마이</h1>
      <p className="mt-1 text-sm text-gray-700">
        입력한 조건은 이 브라우저에만 저장되고, 공고의 지원 가능 여부를 판정하는
        데만 쓰여요.
      </p>

      <div className="mt-4 flex gap-2">
        <SummaryLink
          to="/?view=eligible"
          label="지원 가능한 공고"
          count={hasProfile ? eligibleCount : null}
        />
        <SummaryLink to="/?view=saved" label="찜한 공고" count={saved.length} />
      </div>

      <h2 className="mt-8 mb-3 text-lg font-extrabold">내 조건</h2>
      <ProfileForm key={formKey} profile={profile} />
      {hasProfile && (
        <button
          type="button"
          onClick={reset}
          className="mt-3 px-1 text-sm font-medium text-gray-700 underline"
        >
          입력한 조건 모두 지우기
        </button>
      )}

      <section aria-labelledby="saved-heading" className="mt-8">
        <h2 id="saved-heading" className="mb-3 text-lg font-extrabold">
          찜한 공고
        </h2>
        {saved.length === 0 ? (
          <p className="rounded-2xl bg-gray-100 px-4 py-3.5 text-sm text-gray-700">
            아직 찜한 공고가 없어요. 공고의 별을 누르면 여기와 달력에 모여요.
          </p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200">
            {saved.map((program) => {
              const deadline = getDeadlineInfo(program.deadline, today)
              return (
                <li key={program.id}>
                  <Link
                    to={`/programs/${program.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100"
                  >
                    <div className="min-w-0 flex-1">
                      <CategoryBadge category={program.category} />
                      <p className="mt-1 truncate font-semibold text-gray-900">
                        {program.title}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 text-sm font-extrabold',
                        deadline.state === 'today' || deadline.state === 'soon'
                          ? 'text-urgent'
                          : 'text-gray-500',
                      )}
                    >
                      {deadline.label}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </section>
  )
}
