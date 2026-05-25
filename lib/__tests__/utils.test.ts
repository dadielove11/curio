import { describe, it, expect } from 'vitest'
import { isExpired } from '../utils'

describe('isExpired', () => {
  it('transit + past expiresAt → true', () => {
    expect(isExpired({ transit: true, expiresAt: Date.now() - 1000 })).toBe(true)
  })
  it('transit + future expiresAt → false', () => {
    expect(isExpired({ transit: true, expiresAt: Date.now() + 100_000 })).toBe(false)
  })
  it('non-transit + past expiresAt → false', () => {
    expect(isExpired({ transit: false, expiresAt: Date.now() - 1000 })).toBe(false)
  })
  it('transit + null expiresAt → false', () => {
    expect(isExpired({ transit: true, expiresAt: null })).toBe(false)
  })
})
