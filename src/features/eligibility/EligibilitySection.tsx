import { Link } from 'react-router'
import {
  CheckIcon,
  CrossIcon,
  QuestionIcon,
} from '../../components/icons/ActionIcons'
import Badge from '../../components/ui/Badge'
import { cn } from '../../lib/cn'
import {
  ELIGIBILITY_META,
  REQUIREMENT_LABELS,
  type CheckResult,
  type Eligibility,
} from './eligibility'

const RESULT_VIEW: Record<
  CheckResult,
  { text: string; className: string; Icon: typeof CheckIcon }
> = {
  pass: { text: '충족', className: 'text-success', Icon: CheckIcon },
  fail: { text: '불충족', className: 'text-danger', Icon: CrossIcon },
  missing: { text: '정보 없음', className: 'text-warning', Icon: QuestionIcon },
}

type EligibilitySectionProps = {
  eligibility: Eligibility
  /** Without any saved condition, only the notice's conditions are listed. */
  hasProfile: boolean
}

/**
 * Explains the eligibility result: for each condition, what the notice asks for, what the user
 * entered and whether it is met. Results are always written out, never shown by color alone.
 */
export default function EligibilitySection({
  eligibility,
  hasProfile,
}: EligibilitySectionProps) {
  const { checks, otherRequirements } = eligibility
  const meta = ELIGIBILITY_META[eligibility.status]

  return (
    <section aria-labelledby="eligibility-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="eligibility-heading" className="text-lg font-extrabold">
          지원 조건
        </h2>
        {hasProfile && <Badge tone={meta.tone}>{meta.label}</Badge>}
      </div>
      {hasProfile ? (
        <p className="mt-1 text-sm text-gray-700">{meta.description}</p>
      ) : (
        <p className="mt-1 text-sm text-gray-700">
          <Link to="/me" className="font-bold text-accent underline">
            내 조건을 입력
          </Link>
          하면 조건마다 충족 여부를 알려 드려요.
        </p>
      )}

      {checks.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-gray-100 px-4 py-3 text-sm text-gray-700">
          학년, 학점 같은 별도의 지원 조건이 없어요.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-200 rounded-2xl border border-gray-200">
          {checks.map((check) => {
            const result = RESULT_VIEW[check.result]
            return (
              <li
                key={check.requirement.type}
                className="flex items-start justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm text-gray-500">
                    {REQUIREMENT_LABELS[check.requirement.type]}
                  </p>
                  <p className="mt-0.5 font-semibold text-gray-900">
                    {check.condition}
                  </p>
                  {hasProfile && (
                    <p className="mt-0.5 text-sm text-gray-700">
                      내 정보: {check.userValue ?? '입력 안 함'}
                    </p>
                  )}
                </div>
                {hasProfile && (
                  <span
                    className={cn(
                      'flex shrink-0 items-center gap-1 text-sm font-bold',
                      result.className,
                    )}
                  >
                    <result.Icon width={16} height={16} />
                    {result.text}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {otherRequirements.length > 0 && (
        <div className="mt-4 rounded-2xl bg-gray-100 px-4 py-3">
          <p className="text-sm font-bold text-gray-900">
            공고에서 직접 확인해야 하는 조건
          </p>
          <ul className="mt-1 list-disc pl-5 text-sm text-gray-700">
            {otherRequirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
