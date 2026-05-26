import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { AppShell } from '@/components/AppShell'

export default async function AppPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  // middleware ensures session always exists here
  return <AppShell user={session!.user} />
}
