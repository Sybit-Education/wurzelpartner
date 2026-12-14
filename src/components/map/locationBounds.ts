import type { Location } from '@/models/location'

export const RADOLFZELL_BOUNDS = [
  [47.732, 8.906],
  [47.814, 8.969],
] as const

export function getLocationBounds(locations: readonly Location[]): [number, number][] {
  const coordinates = locations
    .map(({ latLang }) => [Number(latLang?.lat), Number(latLang?.lng)] as const)
    .filter(([latitude, longitude]) => Number.isFinite(latitude) && Number.isFinite(longitude))

  if (coordinates.length < 2) {
    return RADOLFZELL_BOUNDS.map(([latitude, longitude]) => [latitude, longitude])
  }

  const southWest: [number, number] = [
    Math.min(...coordinates.map(([latitude]) => latitude)),
    Math.min(...coordinates.map(([, longitude]) => longitude)),
  ]
  const northEast: [number, number] = [
    Math.max(...coordinates.map(([latitude]) => latitude)),
    Math.max(...coordinates.map(([, longitude]) => longitude)),
  ]

  return [southWest, northEast]
}
