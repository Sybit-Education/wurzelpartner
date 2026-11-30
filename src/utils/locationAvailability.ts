import type { Location } from '@/models/location'

export function hasValidPlantingCoordinates(location: Location): boolean {
  const coordinates = location.geoLocation
  if (typeof coordinates !== 'string') {
    return false
  }

  const parts = coordinates.split(';')
  if (parts.length !== 2 || parts.some((part) => !part.trim())) {
    return false
  }

  const [latitude, longitude] = parts.map(Number)
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

export function isPlantingPlaceAvailable(
  location: Location,
  plantedLocationIds: ReadonlySet<string>,
): boolean {
  return (
    location.id !== undefined &&
    location.id !== null &&
    hasValidPlantingCoordinates(location) &&
    !plantedLocationIds.has(String(location.id))
  )
}
