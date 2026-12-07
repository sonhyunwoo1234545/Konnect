import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button'

describe('Button', () => {
  it('is a plain button by default so it never submits a form by accident', () => {
    render(<Button>저장</Button>)
    expect(screen.getByRole('button', { name: '저장' })).toHaveAttribute(
      'type',
      'button',
    )
  })

  it('calls onClick when pressed', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>찜하기</Button>)
    fireEvent.click(screen.getByRole('button', { name: '찜하기' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not call onClick when disabled', () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        찜하기
      </Button>,
    )
    fireEvent.click(screen.getByRole('button', { name: '찜하기' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it.each(['primary', 'secondary', 'ghost'] as const)(
    'turns the %s text gray and limits hover to enabled buttons',
    (variant) => {
      render(<Button variant={variant}>버튼</Button>)
      const classes = screen.getByRole('button').className.split(' ')
      expect(classes).toContain('disabled:text-gray-500')
      const hovers = classes.filter((name) => name.includes('hover:'))
      expect(hovers.length).toBeGreaterThan(0)
      expect(hovers.every((name) => name.startsWith('not-disabled:'))).toBe(
        true,
      )
    },
  )

  it('gives the filled variants a gray background when disabled', () => {
    render(
      <>
        <Button>주요</Button>
        <Button variant="secondary">보조</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: '주요' })).toHaveClass(
      'disabled:bg-gray-200',
    )
    expect(screen.getByRole('button', { name: '보조' })).toHaveClass(
      'disabled:bg-gray-100',
    )
  })

  it('applies the variant and keeps extra class names', () => {
    render(
      <Button variant="secondary" className="mt-4">
        취소
      </Button>,
    )
    const button = screen.getByRole('button', { name: '취소' })
    expect(button).toHaveClass('bg-white', 'mt-4')
    expect(button).not.toHaveClass('bg-brand-navy')
  })
})
