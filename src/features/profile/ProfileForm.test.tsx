import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  profileStore,
  saveProfile,
  useProfile,
} from '../../stores/profileStore'
import ProfileForm from './ProfileForm'

function ConnectedForm() {
  return <ProfileForm profile={useProfile()} />
}

afterEach(() => {
  window.localStorage.clear()
  profileStore.resetCache()
})

describe('ProfileForm', () => {
  it('saves each choice as soon as it changes', () => {
    render(<ConnectedForm />)
    fireEvent.change(screen.getByLabelText('학년'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('학적 상태'), {
      target: { value: 'enrolled' },
    })
    fireEvent.change(screen.getByLabelText('단과대학'), {
      target: { value: 'business' },
    })
    fireEvent.change(screen.getByLabelText('내국인/유학생'), {
      target: { value: 'international' },
    })
    fireEvent.change(screen.getByLabelText('소득분위'), {
      target: { value: '0' },
    })
    expect(profileStore.read()).toEqual({
      grade: 3,
      status: 'enrolled',
      college: 'business',
      nationality: 'international',
      income: 0,
    })
  })

  it('removes a value when "입력 안 함" is chosen', () => {
    saveProfile({ grade: 2, status: 'leave' })
    render(<ConnectedForm />)
    expect(screen.getByLabelText('학년')).toHaveValue('2')
    fireEvent.change(screen.getByLabelText('학년'), { target: { value: '' } })
    expect(profileStore.read()).toEqual({ status: 'leave' })
  })

  it('saves a valid GPA and rejects an invalid one with a message', () => {
    render(<ConnectedForm />)
    const gpa = screen.getByRole('textbox', { name: '평균 학점' })
    fireEvent.change(gpa, { target: { value: '3.8' } })
    expect(profileStore.read()).toEqual({ gpa: 3.8 })

    fireEvent.change(gpa, { target: { value: '4.7' } })
    expect(gpa).toHaveAttribute('aria-invalid', 'true')
    expect(gpa).toHaveAccessibleDescription(
      '0.00부터 4.50까지, 소수 둘째 자리까지 적어 주세요',
    )
    expect(profileStore.read()).toEqual({ gpa: 3.8 })

    fireEvent.change(gpa, { target: { value: '' } })
    expect(gpa).not.toHaveAttribute('aria-invalid')
    expect(profileStore.read()).toEqual({})
  })

  it('shows a saved GPA with two decimals', () => {
    saveProfile({ gpa: 3.5 })
    render(<ConnectedForm />)
    expect(screen.getByRole('textbox', { name: '평균 학점' })).toHaveValue(
      '3.50',
    )
  })
})
