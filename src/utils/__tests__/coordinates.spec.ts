import { describe, expect, it } from 'vitest'
import { formatLatitude, formatLongitude, parseCoordinates } from '../coordinates'

describe('coordinate formatting', () => {
  it('formats positive coordinates as degrees, minutes and seconds', () => {
    expect(formatLatitude(47.744)).toBe('47° 44′ 38,400″ N')
    expect(formatLongitude(8.9709)).toBe('8° 58′ 15,240″ E')
  })

  it('formats negative coordinates with south and west directions', () => {
    expect(formatLatitude(-47.744)).toBe('47° 44′ 38,400″ S')
    expect(formatLongitude(-8.9709)).toBe('8° 58′ 15,240″ W')
  })

  it('parses valid semicolon-separated coordinates', () => {
    expect(parseCoordinates('47.744;8.9709')).toEqual({
      latitude: 47.744,
      longitude: 8.9709,
    })
  })
})
