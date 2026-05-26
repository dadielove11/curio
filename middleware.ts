import { betterFetch } from '@better-fetch/fetch'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/signup', '/api/auth']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) return NextResponse.next()

  let session = null
  try {
    const { data } = await betterFetch<{ user: unknown }>(
      '/api/auth/get-session',
      {
        baseURL: request.nextUrl.origin,
        headers: { cookie: request.headers.get('cookie') ?? '' },
      }
    )
    session = data
  } catch {
    // treat fetch failure as unauthenticated
  }

  if (!session) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|$).*)'],
}
