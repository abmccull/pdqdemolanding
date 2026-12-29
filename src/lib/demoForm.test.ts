/** @vitest-environment node */

import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FORM_STATE,
  PERSONAL_EMAIL_DOMAINS,
  countPhoneDigits,
  getEmailDomain,
  getFirstErrorField,
  getOrderVolumeLabel,
  isPersonalEmailDomain,
  isQualifiedLead,
  validateDemoForm,
  type FormState,
} from './demoForm'

const validForm: FormState = {
  firstName: 'Alex',
  lastName: 'Rivera',
  email: 'alex@brand.com',
  phone: '(555) 123-4567',
  orderVolume: '5000+',
}

describe('getOrderVolumeLabel', () => {
  it('returns an empty label when no volume is selected', () => {
    expect(getOrderVolumeLabel('')).toBe('')
  })

  it('returns the lower-volume label', () => {
    expect(getOrderVolumeLabel('0-5000')).toBe('0–5,000 orders/month')
  })

  it('returns the qualified-volume label', () => {
    expect(getOrderVolumeLabel('5000+')).toBe('5,000+ orders/month')
  })
})

describe('isQualifiedLead', () => {
  it('qualifies only the 5,000+ monthly order volume', () => {
    expect(isQualifiedLead('5000+')).toBe(true)
    expect(isQualifiedLead('0-5000')).toBe(false)
    expect(isQualifiedLead('')).toBe(false)
  })
})

describe('email helpers', () => {
  it('extracts a normalized domain', () => {
    expect(getEmailDomain('  Alex@Brand.COM ')).toBe('brand.com')
  })

  it('returns null for incomplete addresses', () => {
    expect(getEmailDomain('alex')).toBeNull()
    expect(getEmailDomain('@brand.com')).toBeNull()
    expect(getEmailDomain('alex@')).toBeNull()
  })

  it('flags every configured personal email domain', () => {
    for (const domain of PERSONAL_EMAIL_DOMAINS) {
      expect(isPersonalEmailDomain(domain)).toBe(true)
      expect(isPersonalEmailDomain(domain.toUpperCase())).toBe(true)
    }
    expect(isPersonalEmailDomain('brand.com')).toBe(false)
  })
})

describe('countPhoneDigits', () => {
  it('counts only numeric characters', () => {
    expect(countPhoneDigits('(555) 123-4567')).toBe(10)
    expect(countPhoneDigits('+1 555 123 4567 890')).toBe(14)
  })
})

describe('validateDemoForm', () => {
  it('requires every field on an empty form', () => {
    expect(validateDemoForm(DEFAULT_FORM_STATE)).toEqual({
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
      email: 'Work email is required.',
      phone: 'Phone number is required.',
      orderVolume: 'Please select a monthly order volume.',
    })
  })

  it('accepts a complete work-email submission', () => {
    expect(validateDemoForm(validForm)).toEqual({})
  })

  it('rejects whitespace-only names', () => {
    expect(
      validateDemoForm({
        ...validForm,
        firstName: '   ',
        lastName: '\t',
      }),
    ).toMatchObject({
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
    })
  })

  it('rejects malformed emails and personal email domains', () => {
    expect(
      validateDemoForm({ ...validForm, email: 'not-an-email' }).email,
    ).toBe('Please enter a valid work email.')
    expect(
      validateDemoForm({ ...validForm, email: 'alex@gmail.com' }).email,
    ).toBe('Please enter a valid work email.')
  })

  it('accepts work emails with mixed case and surrounding space', () => {
    expect(
      validateDemoForm({ ...validForm, email: '  Alex@Brand.com ' }),
    ).toEqual({})
  })

  it('requires 10 to 15 phone digits', () => {
    expect(validateDemoForm({ ...validForm, phone: '555-1234' }).phone).toBe(
      'Please enter a valid phone number.',
    )
    expect(
      validateDemoForm({ ...validForm, phone: '1234567890123456' }).phone,
    ).toBe('Please enter a valid phone number.')
    expect(
      validateDemoForm({ ...validForm, phone: '+44 20 7946 0958' }),
    ).toEqual({})
  })
})

describe('getFirstErrorField', () => {
  it('returns the first invalid field in form order', () => {
    expect(
      getFirstErrorField({
        email: 'Work email is required.',
        firstName: 'First name is required.',
      }),
    ).toBe('firstName')
  })

  it('returns null when there are no errors', () => {
    expect(getFirstErrorField({})).toBeNull()
  })
})
