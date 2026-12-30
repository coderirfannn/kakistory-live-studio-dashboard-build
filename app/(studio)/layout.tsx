import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { StudioProvider } from '@/components/studio-provider'
import { getSessionUser } from '@/lib/auth'

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) {
    redirect('/login')
  }

  return (
    <StudioProvider>
      <AppShell>{children}</AppShell>
    </StudioProvider>
  )
}
