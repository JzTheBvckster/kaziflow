import { redirect } from 'next/navigation'
import KaziFlowApp from '@/src/features/dashboard/KaziFlowApp'
import { createClient } from '@/src/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function ProtectedAppPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <KaziFlowApp
      initialProfile={{
        name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'KaziFlow User',
        role: 'Workspace captain',
        email: user.email || 'Signed in',
      }}
    />
  )
}
