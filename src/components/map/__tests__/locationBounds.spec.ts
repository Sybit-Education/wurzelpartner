import { describe, expect, it } from 'vitest'
import { LatLng } from 'leaflet'
import type { Location } from '@/models/location'
import { getLocationBounds } from '../locationBounds'

const locations = [
  { name: 'West', geoLocation: '', latLang: new LatLng(47.72, 8.91) },
  { name: 'East', geoLocation: '', latLang: new LatLng(47.81, 9.02) },
  { name: 'North', geoLocation: '', latLang: new LatLng(47.84, 8.97) },
] satisfies Location[]

describe('getLocationBounds', () => {
  it('creates bounds containing all valid location coordinates', () => {
    expect(getLocationBounds(locations)).toEqual([
      [47.72, 8.91],
      [47.84, 9.02],
    ])
  })

  it('uses the regional fallback for one or no locations', () => {
    const fallback = [
      [47.732, 8.906],
      [47.814, 8.969],
    ]

    expect(getLocationBounds(locations.slice(0, 1))).toEqual(fallback)
    expect(getLocationBounds([])).toEqual(fallback)
  })

  it('ignores invalid marker coordinates', () => {
    expect(
      getLocationBounds([
        ...locations.slice(0, 2),
        {
          name: 'Invalid',
          geoLocation: '',
          latLang: Object.assign(new LatLng(47.84, 8.97), { lat: NaN }),
        },
      ]),
    ).toEqual([
      [47.72, 8.91],
      [47.81, 9.02],
    ])
  })
})
