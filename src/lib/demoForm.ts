export type OrderVolumeOption = '0-5000' | '5000+'

export type FormState = {
  firstName: string
  lastName: string
  email: string
  phone: string
  orderVolume: OrderVolumeOption | ''
}

export type FormErrors = Partial<Record<keyof FormState, string>>

export const PERSONAL_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com',
  'me.com',
  'live.com',
] as const

export const DEFAULT_FORM_STATE: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  orderVolume: '',
}

const BASIC_EMAIL_REGEX = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i

export function getOrderVolumeLabel(
  orderVolume: FormState['orderVolume'],
): string {
  switch (orderVolume) {
    case '5000+':
      return '5,000+ orders/month'
    case '0-5000':
      return '0–5,000 orders/month'
    case '':
      return ''
    default: {
      const exhaustive: never = orderVolume
      return exhaustive
    }
  }
}

export function isQualifiedLead(
  orderVolume: FormState['orderVolume'],
): boolean {
  switch (orderVolume) {
    case '5000+':
      return true
    case '0-5000':
    case '':
      return false
    default: {
      const exhaustive: never = orderVolume
      return exhaustive
    }
  }
}

export function getEmailDomain(email: string): string | null {
  const normalized = email.trim().toLowerCase()
  const atIndex = normalized.lastIndexOf('@')
  if (atIndex <= 0 || atIndex === normalized.length - 1) {
    return null
  }
  return normalized.slice(atIndex + 1)
}

export function isPersonalEmailDomain(domain: string): boolean {
  return (PERSONAL_EMAIL_DOMAINS as readonly string[]).includes(
    domain.trim().toLowerCase(),
  )
}

export function countPhoneDigits(phone: string): number {
  return phone.replace(/\D/g, '').length
}

export function validateDemoForm(formState: FormState): FormErrors {
  const errors: FormErrors = {}

  if (!formState.firstName.trim()) {
    errors.firstName = 'First name is required.'
  }

  if (!formState.lastName.trim()) {
    errors.lastName = 'Last name is required.'
  }

  if (!formState.email.trim()) {
    errors.email = 'Work email is required.'
  } else {
    const email = formState.email.trim().toLowerCase()
    if (!BASIC_EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid work email.'
    } else {
      const domain = getEmailDomain(email)
      if (domain && isPersonalEmailDomain(domain)) {
        errors.email = 'Please enter a valid work email.'
      }
    }
  }

  if (!formState.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else {
    const digitsOnly = countPhoneDigits(formState.phone)
    if (digitsOnly < 10 || digitsOnly > 15) {
      errors.phone = 'Please enter a valid phone number.'
    }
  }

  if (!formState.orderVolume) {
    errors.orderVolume = 'Please select a monthly order volume.'
  }

  return errors
}

export function getFirstErrorField(
  errors: FormErrors,
): keyof FormState | null {
  const fieldOrder: Array<keyof FormState> = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'orderVolume',
  ]

  for (const field of fieldOrder) {
    if (errors[field]) {
      return field
    }
  }

  return null
}

export const QUALIFIED_SUCCESS_MESSAGE =
  'You’re a perfect fit! Choose a time below to meet with the PDQ team.'

export const UNQUALIFIED_SUCCESS_MESSAGE =
  'Thanks for your interest! PDQ is purpose-built for brands processing over 5,000 monthly orders. We’ll reach out once your growth matches our platform capabilities.'
