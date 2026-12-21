export interface DecimalCoordinates {
  latitude: number
  longitude: number
}

export function parseCoordinates(geoLocation: string): DecimalCoordinates | null {
  if (!geoLocation) {
    return null
  }

  const [latitudeValue, longitudeValue] = geoLocation.split(';')
  const latitude = Number(latitudeValue)
  const longitude = Number(longitudeValue)

  if (
    latitudeValue?.trim() === '' ||
    longitudeValue?.trim() === '' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null
  }

  return { latitude, longitude }
}

function formatDegrees(
  decimalDegrees: number,
  positiveDirection: 'N' | 'E',
  negativeDirection: 'S' | 'W',
) {
  const direction = decimalDegrees >= 0 ? positiveDirection : negativeDirection
  let absoluteDegrees = Math.abs(decimalDegrees)

  let degrees = Math.floor(absoluteDegrees)
  let minutesFloat = (absoluteDegrees - degrees) * 60
  let minutes = Math.floor(minutesFloat)
  let seconds = (minutesFloat - minutes) * 60

  seconds = Math.round(seconds * 1000) / 1000
  if (seconds >= 60) {
    seconds = 0
    minutes += 1
  }
  if (minutes >= 60) {
    minutes = 0
    degrees += 1
  }

  const secondsText = seconds.toFixed(3).replace('.', ',')

  return `${degrees}° ${minutes.toString().padStart(2, '0')}′ ${secondsText.padStart(6, '0')}″ ${direction}`
}

export function formatLatitude(decimalDegrees: number): string {
  return formatDegrees(decimalDegrees, 'N', 'S')
}

export function formatLongitude(decimalDegrees: number): string {
  return formatDegrees(decimalDegrees, 'E', 'W')
}
