import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const rootPage = readFileSync(join(process.cwd(), 'app/page.tsx'), 'utf8')
const appPage = readFileSync(join(process.cwd(), 'app/app/page.tsx'), 'utf8')
const appShell = readFileSync(join(process.cwd(), 'components/AppShell.tsx'), 'utf8')
const loginPage = readFileSync(join(process.cwd(), 'app/(auth)/login/page.tsx'), 'utf8')
const signupPage = readFileSync(join(process.cwd(), 'app/(auth)/signup/page.tsx'), 'utf8')

describe('root page route', () => {
  it('serves the public Claude Design landing page instead of the app shell or starter page', () => {
    expect(rootPage).toContain('landing-page')
    expect(rootPage).toContain('把<em>值得回看</em>的碎片')
    expect(rootPage).toContain('href="/login"')
    expect(rootPage).toContain('href="/signup"')
    expect(rootPage).not.toContain('useEntries')
    expect(rootPage).not.toContain('To get started, edit the page.tsx file.')
  })

  it('serves the authenticated app shell at /app', () => {
    expect(appPage).toContain('<AppShell')
    expect(appPage).toContain('session')
    expect(appShell).toContain('useEntries')
    expect(appShell).toContain('ComposePanel')
  })

  it('sends users into the app after login or signup', () => {
    // login/signup pages delegate to AuthModal which owns the redirect
    const authModal = readFileSync(join(process.cwd(), 'components/AuthModal.tsx'), 'utf8')
    expect(authModal).toContain("router.push('/app')")
    expect(loginPage).toContain('AuthModal')
    expect(signupPage).toContain('AuthModal')
  })
})
