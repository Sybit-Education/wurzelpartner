import { describe, expect, it } from 'vitest'
import type { Location } from '@/models/location'
import { isPlantingPlaceAvailable } from '../locationAvailability'

const location = (name: string, id?: string | number): Location => ({
  id,
  name,
  geoLocation: '47.7398;8.9708',
  latLang: { lat: 47.7398, lng: 8.9708 },
})

describe('isPlantingPlaceAvailable', () => {
  it('marks a location with a planted tree as unavailable', () => {
    expect(isPlantingPlaceAvailable(location('Any place', 42), new Set(['42']))).toBe(false)
  })

  it('keeps a location without planted trees available regardless of its name', () => {
    expect(isPlantingPlaceAvailable(location('BSZ Radolfzell', 7), new Set(['42']))).toBe(true)
  })

  it('does not make a location available when it has no ID', () => {
    expect(isPlantingPlaceAvailable(location('Schulhof Nord'), new Set())).toBe(false)
  })

  it('does not make a location available without valid coordinates', () => {
    expect(
      isPlantingPlaceAvailable(
        { ...location('Schulhof Nord', 5), geoLocation: 'not-coordinates' },
        new Set(),
      ),
    ).toBe(false)
  })
})
