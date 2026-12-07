import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import Badge from './Badge'
import Chip from './Chip'

function ToggleChip() {
  const [selected, setSelected] = useState(false)
  return (
    <Chip selected={selected} onClick={() => setSelected((value) => !value)}>
      장학
    </Chip>
  )
}

describe('Chip', () => {
  it('exposes its state with aria-pressed and toggles on click', () => {
    render(<ToggleChip />)
    const chip = screen.getByRole('button', { name: '장학' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it.each([true, false])(
    'looks disabled and ignores hover when disabled (selected: %s)',
    (selected) => {
      render(
        <Chip selected={selected} disabled>
          국제교류
        </Chip>,
      )
      const chip = screen.getByRole('button', { name: '국제교류' })
      expect(chip).toBeDisabled()
      expect(chip).toHaveClass('disabled:bg-gray-100', 'disabled:text-gray-500')
      const hovers = chip.className
        .split(' ')
        .filter((name) => name.includes('hover:'))
      expect(hovers.every((name) => name.startsWith('not-disabled:'))).toBe(
        true,
      )
    },
  )

  it('does not submit a surrounding form', () => {
    render(
      <form>
        <Chip selected={false}>교내활동</Chip>
      </form>,
    )
    expect(screen.getByRole('button', { name: '교내활동' })).toHaveAttribute(
      'type',
      'button',
    )
  })
})

describe('Badge', () => {
  it('shows its text and uses the tone colors', () => {
    render(<Badge tone="success">지원 가능</Badge>)
    expect(screen.getByText('지원 가능')).toHaveClass(
      'bg-success-weak',
      'text-success',
    )
  })

  it('falls back to the neutral tone', () => {
    render(<Badge>원문 확인 필요</Badge>)
    expect(screen.getByText('원문 확인 필요')).toHaveClass('bg-gray-100')
  })
})
