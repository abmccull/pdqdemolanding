import React, { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { pushDataLayerEvent } from './lib/analytics'
import {
  DEFAULT_FORM_STATE,
  QUALIFIED_SUCCESS_MESSAGE,
  UNQUALIFIED_SUCCESS_MESSAGE,
  getFirstErrorField,
  getOrderVolumeLabel,
  isQualifiedLead,
  validateDemoForm,
  type FormErrors,
  type FormState,
  type OrderVolumeOption,
} from './lib/demoForm'
import { HUBSPOT_EMBED_URL, loadHubSpotMeetings } from './lib/hubspotMeetings'

const CUSTOMER_BRANDS = [
  'Laura Geller',
  'Cozy Earth',
  'Jones Road Beauty',
  'Underoutfit',
  'Tushy',
  'Groove Life',
] as const

const App: React.FC = () => {
  const [formState, setFormState] = useState<FormState>(DEFAULT_FORM_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [showCalendar, setShowCalendar] = useState(false)
  const schedulerRef = useRef<HTMLElement | null>(null)
  const firstNameRef = useRef<HTMLInputElement | null>(null)
  const lastNameRef = useRef<HTMLInputElement | null>(null)
  const emailRef = useRef<HTMLInputElement | null>(null)
  const phoneRef = useRef<HTMLInputElement | null>(null)
  const orderVolumeRef = useRef<HTMLInputElement | null>(null)

  const orderVolumeLabel = useMemo(
    () => getOrderVolumeLabel(formState.orderVolume),
    [formState.orderVolume],
  )

  useEffect(() => {
    if (!showCalendar) {
      return
    }

    loadHubSpotMeetings(schedulerRef.current?.querySelector(
      '.meetings-iframe-container',
    ) ?? null)

    pushDataLayerEvent({
      event: 'hubspot_calendar_viewed',
      orderVolume: orderVolumeLabel,
    })
  }, [showCalendar, orderVolumeLabel])

  const handleChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setSuccessMessage('')
  }

  const handleOrderVolumeChange = (value: OrderVolumeOption) => {
    handleChange('orderVolume', value)
    if (isQualifiedLead(value)) {
      setShowCalendar(true)
      pushDataLayerEvent({
        event: 'order_volume_qualified',
        orderVolume: getOrderVolumeLabel(value),
      })
    } else {
      setShowCalendar(false)
    }
  }

  const focusFirstError = (validationErrors: FormErrors) => {
    const firstErrorField = getFirstErrorField(validationErrors)
    switch (firstErrorField) {
      case 'firstName':
        firstNameRef.current?.focus()
        break
      case 'lastName':
        lastNameRef.current?.focus()
        break
      case 'email':
        emailRef.current?.focus()
        break
      case 'phone':
        phoneRef.current?.focus()
        break
      case 'orderVolume':
        orderVolumeRef.current?.focus()
        break
      case null:
        break
      default: {
        const exhaustive: never = firstErrorField
        return exhaustive
      }
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateDemoForm(formState)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      focusFirstError(validationErrors)
      return
    }

    pushDataLayerEvent({
      event: 'demo_form_submitted',
      orderVolume: orderVolumeLabel,
    })

    if (!isQualifiedLead(formState.orderVolume)) {
      setSuccessMessage(UNQUALIFIED_SUCCESS_MESSAGE)
      setShowCalendar(false)
      return
    }

    setSuccessMessage(QUALIFIED_SUCCESS_MESSAGE)
    setShowCalendar(true)
    window.setTimeout(() => {
      schedulerRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 150)
  }

  return (
    <div className="page">
      <a className="skip-link" href="#demo-form">
        Skip to demo form
      </a>
      <div className="page__brand-bar" role="banner">
        <div className="page__brand-bar-inner">
          <a
            className="page__brand-link"
            href="https://www.prettydamnquick.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              className="page__brand-logo"
              src="/pdq-logo-wordmark.svg"
              alt="PrettyDamnQuick"
            />
          </a>
        </div>
      </div>
      <header className="hero">
        <div className="hero__text-block">
          <span className="hero__tag">Trusted by Shopify Plus trailblazers</span>
          <h1 className="hero__headline">
            Turn your checkout into a profit engine.
          </h1>
          <p className="hero__subheadline">
            Show every customer their perfect checkout — segment, personalize,
            and A/B test in real time.
          </p>
          <p className="hero__intro">
            Ready to unlock your checkout’s full potential?
          </p>
        </div>
      </header>

      <main className="content">
        <section className="content__left" aria-labelledby="demo-form-heading">
          <h2 id="demo-form-heading" className="visually-hidden">
            Book a demo
          </h2>
          <form
            id="demo-form"
            className="demo-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="demo-form__row">
              <div className="demo-form__field">
                <label htmlFor="firstName">First Name</label>
                <input
                  ref={firstNameRef}
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={formState.firstName}
                  onChange={(event) =>
                    handleChange('firstName', event.target.value)
                  }
                  placeholder="Alex"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.firstName)}
                  aria-describedby={
                    errors.firstName ? 'firstName-error' : undefined
                  }
                />
                {errors.firstName && (
                  <p id="firstName-error" className="demo-form__error">
                    {errors.firstName}
                  </p>
                )}
              </div>
              <div className="demo-form__field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  ref={lastNameRef}
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={formState.lastName}
                  onChange={(event) =>
                    handleChange('lastName', event.target.value)
                  }
                  placeholder="Rivera"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.lastName)}
                  aria-describedby={
                    errors.lastName ? 'lastName-error' : undefined
                  }
                />
                {errors.lastName && (
                  <p id="lastName-error" className="demo-form__error">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div className="demo-form__field">
              <label htmlFor="email">Work Email</label>
              <input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formState.email}
                onChange={(event) => handleChange('email', event.target.value)}
                placeholder="you@brand.com"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="demo-form__error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="demo-form__field">
              <label htmlFor="phone">Phone Number</label>
              <input
                ref={phoneRef}
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formState.phone}
                onChange={(event) => handleChange('phone', event.target.value)}
                placeholder="(555) 123-4567"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
              />
              {errors.phone && (
                <p id="phone-error" className="demo-form__error">
                  {errors.phone}
                </p>
              )}
            </div>

            <fieldset
              className="demo-form__field demo-form__field--fieldset"
              aria-invalid={Boolean(errors.orderVolume)}
              aria-describedby={
                errors.orderVolume ? 'orderVolume-error' : undefined
              }
            >
              <legend>Monthly Orders</legend>
              <div className="demo-form__radio-group">
                <label className="demo-form__radio">
                  <input
                    ref={orderVolumeRef}
                    type="radio"
                    name="orderVolume"
                    value="0-5000"
                    checked={formState.orderVolume === '0-5000'}
                    onChange={() => handleOrderVolumeChange('0-5000')}
                    required
                  />
                  <span>0–5,000 orders/month</span>
                </label>
                <label className="demo-form__radio">
                  <input
                    type="radio"
                    name="orderVolume"
                    value="5000+"
                    checked={formState.orderVolume === '5000+'}
                    onChange={() => handleOrderVolumeChange('5000+')}
                    required
                  />
                  <span>5,000+ orders/month</span>
                </label>
              </div>
              {errors.orderVolume && (
                <p id="orderVolume-error" className="demo-form__error">
                  {errors.orderVolume}
                </p>
              )}
            </fieldset>

            <button type="submit" className="demo-form__submit">
              Book My Demo
            </button>

            {successMessage && (
              <div
                className={`demo-form__success demo-form__success--${showCalendar ? 'qualified' : 'not-qualified'}`}
                role="status"
              >
                <p>{successMessage}</p>
                {showCalendar && (
                  <button
                    type="button"
                    className="demo-form__success-button"
                    onClick={() =>
                      schedulerRef.current?.scrollIntoView({
                        behavior: 'smooth',
                      })
                    }
                  >
                    Schedule Now
                  </button>
                )}
              </div>
            )}
          </form>
        </section>

        <aside className="content__right" aria-label="Why PDQ">
          <figure className="value-card__visual">
            <img
              src="/pdq-hero-visual.svg"
              alt="PDQ personalizes checkout flows with segmented delivery options"
            />
            <figcaption>
              Checkout segmentation, personalization, and profit-aware delivery.
            </figcaption>
          </figure>
          <div className="value-card">
            <h2 className="value-card__headline">
              Why leading brands choose PDQ
            </h2>
            <ul className="value-card__list">
              <li>
                Segment every shopper — tailor checkout by location, cart size,
                and first-time vs. returning customers.
              </li>
              <li>
                A/B test directly in checkout — optimize shipping, offers, trust
                badges, and upsells.
              </li>
              <li>
                Profit-first logic — only show free express shipping when it
                boosts margins.
              </li>
              <li>
                Increase conversion and AOV with delivery promises that adapt
                dynamically.
              </li>
              <li>
                Proven impact: Laura Geller added $14M in annualized revenue with
                PDQ’s segmented checkout.
              </li>
            </ul>
            <div className="value-card__tagline">
              Trusted by the fastest-growing Shopify Plus brands.
            </div>
            <div className="value-card__logos" aria-label="Customer logos">
              {CUSTOMER_BRANDS.map((brand) => (
                <div key={brand} className="value-card__logo-pill">
                  {brand}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      <section
        ref={schedulerRef}
        className={`scheduler ${showCalendar ? 'scheduler--visible' : ''}`}
        aria-hidden={!showCalendar}
        aria-labelledby="scheduler-heading"
      >
        <h2 id="scheduler-heading" className="visually-hidden">
          Schedule a PDQ demo
        </h2>
        {showCalendar ? (
          <div
            className="meetings-iframe-container"
            data-src={HUBSPOT_EMBED_URL}
          />
        ) : (
          <div className="scheduler__placeholder">
            <p>Select “5,000+ orders/month” to unlock your priority scheduler.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default App
