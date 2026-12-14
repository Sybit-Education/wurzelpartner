export function formatPublicUsername(username: string | null | undefined): string {
  const parts = username?.trim().split(/\s+/).filter(Boolean) ?? []

  if (parts.length === 0) return 'Unbekannter Account'

  const firstName = parts[0]
  if (parts.length === 1) {
    return `${Array.from(firstName)[0]?.toLocaleUpperCase('de-DE') ?? ''}.`
  }

  const lastNameInitial = Array.from(parts[parts.length - 1])[0]?.toLocaleUpperCase('de-DE')
  return lastNameInitial ? `${firstName} ${lastNameInitial}.` : 'Unbekannter Account'
}
