/** @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HUBSPOT_EMBED_URL,
  HUBSPOT_MEETINGS_SCRIPT_ATTR,
  HUBSPOT_MEETINGS_SCRIPT_SRC,
  initializeHubSpotMeeting,
  loadHubSpotMeetings,
} from './hubspotMeetings'

describe('initializeHubSpotMeeting', () => {
  afterEach(() => {
    window.MeetingsEmbed = undefined
  })

  it('sets the embed URL and loads the HubSpot widget', () => {
    const container = document.createElement('div')
    const load = vi.fn()
    window.MeetingsEmbed = { load }

    initializeHubSpotMeeting(container)

    expect(container.getAttribute('data-src')).toBe(HUBSPOT_EMBED_URL)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('does nothing when the container is missing', () => {
    const load = vi.fn()
    window.MeetingsEmbed = { load }

    initializeHubSpotMeeting(null)

    expect(load).not.toHaveBeenCalled()
  })
})

describe('loadHubSpotMeetings', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    window.MeetingsEmbed = undefined
  })

  it('injects the HubSpot script once', () => {
    const container = document.createElement('div')

    loadHubSpotMeetings(container)

    const scripts = document.querySelectorAll(
      `script[data-hubspot-meetings="${HUBSPOT_MEETINGS_SCRIPT_ATTR}"]`,
    )
    expect(scripts).toHaveLength(1)
    expect(scripts[0]).toHaveAttribute('src', HUBSPOT_MEETINGS_SCRIPT_SRC)

    loadHubSpotMeetings(container)
    expect(
      document.querySelectorAll(
        `script[data-hubspot-meetings="${HUBSPOT_MEETINGS_SCRIPT_ATTR}"]`,
      ),
    ).toHaveLength(1)
  })
})
