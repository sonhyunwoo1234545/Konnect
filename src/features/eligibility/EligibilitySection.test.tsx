import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Program, UserProfile } from '../../domain/program'
import { evaluateEligibility } from './eligibility'
import EligibilitySection from './EligibilitySection'

const PROGRAM: Program = {
  id: 'p',
  title: '성적우수 장학생 선발',
  organizer: '학생지원팀',
  category: 'scholarship',
  summary: '',
  description: '',
  applyStart: '2026-12-04',
  deadline: '2026-12-16',
  requirements: [
    { type: 'grade', allowed: [2, 3, 4] },
    { type: 'status', allowed: ['enrolled'] },
    { type: 'gpa', min: 3.5 },
  ],
  otherRequirements: ['면접'],
}

function renderSection(profile: UserProfile, program = PROGRAM) {
  render(
    <MemoryRouter>
      <EligibilitySection
        eligibility={evaluateEligibility(program, profile)}
        hasProfile={Object.keys(profile).length > 0}
      />
    </MemoryRouter>,
  )
}

const rowOf = (label: string) =>
  screen.getByText(label, { selector: 'p' }).closest('li')!

describe('EligibilitySection', () => {
  it('lists each condition with what the user entered and the result', () => {
    renderSection({ grade: 1, gpa: 3.8 })
    expect(screen.getByText('지원 불가')).toBeInTheDocument()

    const grade = rowOf('학년')
    expect(within(grade).getByText('2~4학년')).toBeInTheDocument()
    expect(within(grade).getByText('내 정보: 1학년')).toBeInTheDocument()
    expect(within(grade).getByText('불충족')).toBeInTheDocument()

    const status = rowOf('학적 상태')
    expect(within(status).getByText('내 정보: 입력 안 함')).toBeInTheDocument()
    expect(within(status).getByText('정보 없음')).toBeInTheDocument()

    expect(within(rowOf('평균 학점')).getByText('충족')).toBeInTheDocument()
  })

  it('lists conditions the app cannot check', () => {
    renderSection({ grade: 3 })
    expect(
      screen.getByText('공고에서 직접 확인해야 하는 조건'),
    ).toBeInTheDocument()
    expect(screen.getByText('면접')).toBeInTheDocument()
  })

  it('shows only the notice conditions and a link when nothing is entered', () => {
    renderSection({})
    expect(screen.getByText('2~4학년')).toBeInTheDocument()
    expect(screen.queryByText(/내 정보:/)).not.toBeInTheDocument()
    expect(screen.queryByText('정보 입력 필요')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: '내 조건을 입력' }),
    ).toHaveAttribute('href', '/me')
  })

  it('says when a program has no conditions', () => {
    renderSection(
      { grade: 2 },
      { ...PROGRAM, requirements: [], otherRequirements: [] },
    )
    expect(screen.getByText('지원 가능')).toBeInTheDocument()
    expect(
      screen.getByText('학년, 학점 같은 별도의 지원 조건이 없어요.'),
    ).toBeInTheDocument()
  })
})
