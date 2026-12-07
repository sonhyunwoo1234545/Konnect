import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import TextField from './TextField'

describe('TextField', () => {
  it('is reachable by its label', () => {
    render(<TextField label="평균 학점" />)
    expect(
      screen.getByRole('textbox', { name: '평균 학점' }),
    ).toBeInTheDocument()
  })

  it('links the hint to the input', () => {
    render(<TextField label="평균 학점" hint="4.5 만점 기준" />)
    expect(
      screen.getByRole('textbox', { name: '평균 학점' }),
    ).toHaveAccessibleDescription('4.5 만점 기준')
  })

  it('shows the error instead of the hint and marks the input invalid', () => {
    render(
      <TextField
        label="평균 학점"
        hint="4.5 만점 기준"
        error="0.00부터 4.50까지 적어 주세요"
      />,
    )
    const input = screen.getByRole('textbox', { name: '평균 학점' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('0.00부터 4.50까지 적어 주세요')
    expect(screen.queryByText('4.5 만점 기준')).not.toBeInTheDocument()
  })

  it('keeps the error linked and invalid when the caller passes its own ARIA props', () => {
    render(
      <>
        <p id="extra">학점 안내</p>
        <TextField
          label="평균 학점"
          error="범위를 확인해 주세요"
          aria-describedby="extra"
          aria-invalid={false}
        />
      </>,
    )
    const input = screen.getByRole('textbox', { name: '평균 학점' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('학점 안내 범위를 확인해 주세요')
  })

  it('has no description or invalid flag without hint or error', () => {
    render(<TextField label="학과" />)
    const input = screen.getByRole('textbox', { name: '학과' })
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('works as a controlled input', () => {
    function Controlled() {
      const [value, setValue] = useState('')
      return (
        <TextField
          label="학과"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      )
    }
    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: '학과' })
    fireEvent.change(input, { target: { value: '경영학과' } })
    expect(input).toHaveValue('경영학과')
  })

  it('gives each field its own id when several are on a page', () => {
    render(
      <>
        <TextField label="학과" hint="예: 경영학과" />
        <TextField label="학년" hint="1~4" />
      </>,
    )
    const first = screen.getByRole('textbox', { name: '학과' })
    const second = screen.getByRole('textbox', { name: '학년' })
    expect(first.id).not.toBe(second.id)
    expect(second).toHaveAccessibleDescription('1~4')
  })
})
