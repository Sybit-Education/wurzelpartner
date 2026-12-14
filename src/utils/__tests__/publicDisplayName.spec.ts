import { describe, expect, it } from 'vitest'
import { formatPublicUsername } from '../publicDisplayName'

describe('formatPublicUsername', () => {
  it.each([
    { username: 'Mara Weber', expected: 'Mara W.' },
    { username: '  Anna Maria Beispiel  ', expected: 'Anna B.' },
    { username: 'Mara', expected: 'M.' },
    { username: '', expected: 'Unbekannter Account' },
    { username: undefined, expected: 'Unbekannter Account' },
  ])('formats $username as $expected', ({ username, expected }) => {
    expect(formatPublicUsername(username)).toBe(expected)
  })
})
