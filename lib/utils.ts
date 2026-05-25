export function isExpired(entry: { transit: boolean; expiresAt: number | null | undefined }) {
  return entry.transit && entry.expiresAt != null && entry.expiresAt < Date.now()
}
