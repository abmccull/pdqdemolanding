export const HUBSPOT_EMBED_URL =
  'https://meetings-eu1.hubspot.com/alec-mccullough/demo?embed=true'

export const HUBSPOT_MEETINGS_SCRIPT_SRC =
  'https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js'

export const HUBSPOT_MEETINGS_SCRIPT_ATTR = 'pdq-meetings-embed'

export function initializeHubSpotMeeting(container: HTMLElement | null): void {
  if (!container) {
    return
  }

  if (!container.getAttribute('data-src')) {
    container.setAttribute('data-src', HUBSPOT_EMBED_URL)
  }

  if (window.MeetingsEmbed?.load) {
    window.MeetingsEmbed.load()
  }
}

export function loadHubSpotMeetings(container: HTMLElement | null): void {
  const existingScript = document.querySelector(
    `script[data-hubspot-meetings="${HUBSPOT_MEETINGS_SCRIPT_ATTR}"]`,
  )

  if (existingScript) {
    initializeHubSpotMeeting(container)
    return
  }

  const script = document.createElement('script')
  script.src = HUBSPOT_MEETINGS_SCRIPT_SRC
  script.type = 'text/javascript'
  script.async = true
  script.defer = true
  script.dataset.hubspotMeetings = HUBSPOT_MEETINGS_SCRIPT_ATTR
  script.onload = () => {
    initializeHubSpotMeeting(container)
  }
  document.body.appendChild(script)
}
