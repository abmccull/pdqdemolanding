/** @vitest-environment jsdom */

import { beforeEach, describe, expect, it } from 'vitest'
import { pushDataLayerEvent } from './analytics'

describe('pushDataLayerEvent', () => {
  beforeEach(() => {
    window.dataLayer = undefined
  })

  it('creates the dataLayer when it is missing', () => {
    pushDataLayerEvent({
      event: 'demo_form_submitted',
      orderVolume: '5,000+ orders/month',
    })

    expect(window.dataLayer).toEqual([
      {
        event: 'demo_form_submitted',
        orderVolume: '5,000+ orders/month',
      },
    ])
  })

  it('appends to an existing dataLayer without adding lead PII', () => {
    window.dataLayer = [{ event: 'page_view' }]

    pushDataLayerEvent({
      event: 'order_volume_qualified',
      orderVolume: '5,000+ orders/month',
    })

    expect(window.dataLayer).toHaveLength(2)
    expect(window.dataLayer?.[1]).toEqual({
      event: 'order_volume_qualified',
      orderVolume: '5,000+ orders/month',
    })
    expect(JSON.stringify(window.dataLayer)).not.toMatch(/@/)
  })
})
