import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ChevronLeftIcon, StarIcon } from '../components/icons/ActionIcons'
import { buttonStyles } from '../components/ui/buttonStyles'
import { getProgram } from '../data/programRepository'
import { categoryLabel } from '../domain/program'
import { evaluateEligibility } from '../features/eligibility/eligibility'
import EligibilitySection from '../features/eligibility/EligibilitySection'
import CategoryBadge from '../features/programs/CategoryBadge'
import { formatDate, getDeadlineInfo } from '../features/programs/deadline'
import { cn } from '../lib/cn'
import { useToday } from '../lib/useToday'
import { toggleBookmark, useBookmarks } from '../stores/bookmarkStore'
import { hasAnyProfileField, useProfile } from '../stores/profileStore'

function BackButton() {
  const navigate = useNavigate()
  const location = useLocation()
  // A page opened directly (no in-app history) goes back to the list instead of leaving the app.
  const canGoBack = location.key !== 'default'
  return (
    <button
      type="button"
      aria-label="뒤로"
      onClick={() => (canGoBack ? navigate(-1) : navigate('/'))}
      className="-ml-2.5 inline-flex size-10 items-center justify-center rounded-[10px] text-gray-700 hover:bg-gray-100"
    >
      <ChevronLeftIcon width={24} height={24} />
    </button>
  )
}

export default function ProgramDetailPage() {
  const { id = '' } = useParams()
  const today = useToday()
  const profile = useProfile()
  const bookmarks = useBookmarks()
  const program = getProgram(id)

  if (!program) {
    return (
      <section>
        <BackButton />
        <h1 className="mt-4 text-2xl font-bold">공고를 찾을 수 없어요</h1>
        <p className="mt-2 text-gray-700">주소가 바뀌었거나 삭제된 공고예요.</p>
        <Link to="/" className={cn(buttonStyles(), 'mt-6')}>
          공고 목록으로
        </Link>
      </section>
    )
  }

  const deadline = getDeadlineInfo(program.deadline, today)
  const saved = bookmarks.includes(program.id)
  const hasProfile = hasAnyProfileField(profile)
  const period = program.deadline
    ? `${formatDate(program.applyStart)} ~ ${formatDate(program.deadline)}`
    : `${formatDate(program.applyStart)}부터 · 상시 모집`
  const summary: [string, string][] = [
    ['내용', program.description],
    ['카테고리', categoryLabel(program.category)],
    ['주관', program.organizer],
    ['신청 기간', period],
  ]

  return (
    <article>
      <BackButton />

      <header className="mt-3">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
            <CategoryBadge category={program.category} />
            <span>· {program.organizer}</span>
          </p>
          <span
            className={cn(
              'shrink-0 text-2xl font-extrabold',
              deadline.state === 'today' || deadline.state === 'soon'
                ? 'text-urgent'
                : 'text-gray-500',
            )}
          >
            {deadline.state === 'today' ? 'D-DAY' : deadline.label}
          </span>
        </div>
        <h1 className="mt-3 text-2xl leading-[1.38] font-extrabold text-gray-900">
          {program.title}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-gray-500">{period}</p>
      </header>

      <div className="-mx-5 mt-6 border-t border-gray-200 px-5 pt-6">
        <EligibilitySection
          eligibility={evaluateEligibility(program, profile)}
          hasProfile={hasProfile}
        />
      </div>

      <section
        aria-labelledby="summary-heading"
        className="-mx-5 mt-6 border-t border-gray-200 px-5 pt-6"
      >
        <h2 id="summary-heading" className="text-lg font-extrabold">
          공지 요약
        </h2>
        <dl className="mt-3 space-y-2.5">
          {summary.map(([term, value]) => (
            <div key={term} className="flex gap-3">
              <dt className="w-20 shrink-0 text-gray-500">{term}</dt>
              <dd className="leading-6 text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-gray-500">
          서비스 시연을 위해 만든 예시 공고라 원문 링크가 없어요.
        </p>
      </section>

      {/* White band behind the buttons so scrolled text never shows through. */}
      <div className="sticky bottom-0 -mx-5 mt-8 flex gap-2 bg-white px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pb-6">
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => toggleBookmark(program.id)}
          className="flex h-14 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-accent-weak px-4 text-[17px] font-bold text-accent"
        >
          <StarIcon filled={saved} width={18} height={18} />
          {saved ? '찜함' : '찜하기'}
        </button>
        <Link
          to="/me"
          className="flex h-14 flex-1 items-center justify-center rounded-2xl bg-accent px-4 text-[17px] font-bold text-white hover:bg-accent-strong"
        >
          {hasProfile ? '내 조건 수정하기' : '내 조건 입력하기'}
        </Link>
      </div>
    </article>
  )
}
