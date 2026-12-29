export type DataLayerEvent = {
  event: string
  orderVolume: string
}

export function pushDataLayerEvent(payload: DataLayerEvent): void {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(payload)
}
