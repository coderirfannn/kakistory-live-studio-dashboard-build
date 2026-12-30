import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { StudioProvider } from '@/components/studio-provider'
import { getSessionUser } from '@/lib/auth'
import { getBootstrapSnapshot } from '@/lib/studio-repo'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) {
    redirect('/login')
  }

  const initialData = await getBootstrapSnapshot().catch(() => undefined)

  return (
    <StudioProvider initialData={initialData}>
      <AppShell>{children}</AppShell>
    </StudioProvider>
  )
}
