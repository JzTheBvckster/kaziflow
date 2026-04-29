import { NextResponse } from 'next/server'
import { prisma } from '@/src/lib/prisma'
import { createClient } from '@/src/lib/supabase/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')
  const nextPath = next && next.startsWith('/') ? next : '/'

  if (!code) {
    const redirectUrl = new URL('/login', requestUrl.origin)
    redirectUrl.searchParams.set('message', 'Login link is missing or expired.')
    return NextResponse.redirect(redirectUrl)
  }

  const supabase = createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    const redirectUrl = new URL('/login', requestUrl.origin)
    redirectUrl.searchParams.set('message', error.message)
    return NextResponse.redirect(redirectUrl)
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user?.email) {
    try {
      const avatarUrl =
        user.user_metadata?.avatar_url ||
        user.user_metadata?.picture ||
        null

      await prisma.profile.upsert({
        where: { id: user.id },
        create: {
          id: user.id,
          email: user.email,
          fullName:
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            null,
          avatarUrl,
        },
        update: {
          email: user.email,
          fullName:
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            undefined,
          avatarUrl: avatarUrl || undefined,
        },
      })
    } catch (profileError) {
      console.error('Profile sync failed after OAuth callback.', profileError)
    }
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin))
}
