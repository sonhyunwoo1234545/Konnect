import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import type { Program } from '../../domain/program'
import { bookmarkStore } from '../../stores/bookmarkStore'
import ProgramCard from './ProgramCard'

const PROGRAM: Program = {
  id: 'scholarship-merit',
  title: '성적우수 장학생 선발',
  organizer: '학생지원팀',
  category: 'scholarship',
  summary: '등록금 일부를 지원합니다.',
  description: '',
  applyStart: '2026-12-04',
  deadline: '2026-12-16',
  requirements: [],
  otherRequirements: [],
}

function renderCard(program = PROGRAM) {
  render(
    <MemoryRouter>
      <ProgramCard program={program} today="2026-12-11" />
    </MemoryRouter>,
  )
}

afterEach(() => {
  window.localStorage.clear()
  bookmarkStore.resetCache()
})

describe('ProgramCard', () => {
  it('shows the title as a link to the detail page', () => {
    renderCard()
    expect(
      screen.getByRole('link', { name: '성적우수 장학생 선발' }),
    ).toHaveAttribute('href', '/programs/scholarship-merit')
  })

  it('shows category, organizer and deadline', () => {
    renderCard()
    expect(screen.getByText('장학')).toBeInTheDocument()
    expect(screen.getByText('학생지원팀')).toBeInTheDocument()
    expect(screen.getByText('D-5')).toBeInTheDocument()
    expect(screen.getByText('12월 16일(수) 마감')).toBeInTheDocument()
  })

  it('shows rolling programs without a date', () => {
    renderCard({ ...PROGRAM, deadline: null })
    expect(screen.getByText('상시 모집')).toBeInTheDocument()
    expect(screen.queryByText(/마감$/)).not.toBeInTheDocument()
  })

  it('toggles the bookmark and saves it', () => {
    renderCard()
    const button = screen.getByRole('button', {
      name: '성적우수 장학생 선발 찜하기',
    })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(bookmarkStore.read()).toEqual(['scholarship-merit'])
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(bookmarkStore.read()).toEqual([])
  })
})
