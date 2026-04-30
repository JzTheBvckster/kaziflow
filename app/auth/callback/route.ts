import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { prisma } from '@/src/lib/prisma'
import { requiredEnv, supabasePublishableKey } from '@/src/lib/env'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')
  const nextPath = next && next.startsWith('/') ? next : '/'
  const redirectResponse = NextResponse.redirect(new URL(nextPath, requestUrl.origin))

  if (!code) {
    const redirectUrl = new URL('/login', requestUrl.origin)
    redirectUrl.searchParams.set('message', 'Login link is missing or expired.')
    return NextResponse.redirect(redirectUrl)
  }

  const supabase = createServerClient(
    requiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
    supabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return request.headers
            .get('cookie')
            ?.split(';')
            .map((cookie) => {
              const [name, ...value] = cookie.trim().split('=')
              return { name, value: value.join('=') }
            })
            .filter((cookie) => cookie.name) ?? []
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            redirectResponse.cookies.set(name, value, options)
          })
        },
      },
    },
  )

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

  return redirectResponse
}
