/** @vitest-environment jsdom */

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  QUALIFIED_SUCCESS_MESSAGE,
  UNQUALIFIED_SUCCESS_MESSAGE,
} from './lib/demoForm'

vi.mock('./lib/hubspotMeetings', async () => {
  const actual = await vi.importActual<typeof import('./lib/hubspotMeetings')>(
    './lib/hubspotMeetings',
  )
  return {
    ...actual,
    loadHubSpotMeetings: vi.fn(),
  }
})

async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
  orderVolume: '0-5000' | '5000+',
) {
  await user.type(screen.getByLabelText('First Name'), 'Alex')
  await user.type(screen.getByLabelText('Last Name'), 'Rivera')
  await user.type(screen.getByLabelText('Work Email'), 'alex@brand.com')
  await user.type(screen.getByLabelText('Phone Number'), '5551234567')
  await user.click(
    screen.getByRole('radio', {
      name:
        orderVolume === '5000+'
          ? '5,000+ orders/month'
          : '0–5,000 orders/month',
    }),
  )
}

describe('App demo form', () => {
  beforeEach(() => {
    window.dataLayer = []
  })

  it('renders the booking form and value proposition', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: 'Turn your checkout into a profit engine.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Book My Demo' })).toBeInTheDocument()
    expect(screen.getByLabelText('Work Email')).toBeInTheDocument()
  })

  it('shows field errors and focuses the first invalid field', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Book My Demo' }))

    expect(screen.getByText('First name is required.')).toBeInTheDocument()
    expect(screen.getByLabelText('First Name')).toHaveFocus()
    expect(screen.getByLabelText('First Name')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('rejects personal email addresses', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('First Name'), 'Alex')
    await user.type(screen.getByLabelText('Last Name'), 'Rivera')
    await user.type(screen.getByLabelText('Work Email'), 'alex@gmail.com')
    await user.type(screen.getByLabelText('Phone Number'), '5551234567')
    await user.click(screen.getByRole('radio', { name: '0–5,000 orders/month' }))
    await user.click(screen.getByRole('button', { name: 'Book My Demo' }))

    expect(
      screen.getByText('Please enter a valid work email.'),
    ).toBeInTheDocument()
  })

  it('shows the unqualified success message for lower order volume', async () => {
    const user = userEvent.setup()
    render(<App />)

    await fillValidForm(user, '0-5000')
    await user.click(screen.getByRole('button', { name: 'Book My Demo' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      UNQUALIFIED_SUCCESS_MESSAGE,
    )
    expect(
      screen.queryByRole('button', { name: 'Schedule Now' }),
    ).not.toBeInTheDocument()
  })

  it('unlocks scheduling for qualified order volume', async () => {
    const user = userEvent.setup()
    render(<App />)

    await fillValidForm(user, '5000+')
    await user.click(screen.getByRole('button', { name: 'Book My Demo' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      QUALIFIED_SUCCESS_MESSAGE,
    )
    expect(
      screen.getByRole('button', { name: 'Schedule Now' }),
    ).toBeInTheDocument()
    expect(window.dataLayer).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ event: 'order_volume_qualified' }),
        expect.objectContaining({ event: 'demo_form_submitted' }),
        expect.objectContaining({ event: 'hubspot_calendar_viewed' }),
      ]),
    )
  })
})
