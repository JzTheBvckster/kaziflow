import { NextResponse } from 'next/server'
import { createClient } from '@/src/lib/supabase/server'

function getOrigin(request: Request) {
  const requestUrl = new URL(request.url)
  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`
  }

  return requestUrl.origin
}

export async function GET(request: Request) {
  const origin = getOrigin(request)
  const redirectTo = `${origin}/auth/callback?next=/`

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo,
      },
    })

    if (error) {
      const redirectUrl = new URL('/login', origin)
      redirectUrl.searchParams.set('message', error.message)
      return NextResponse.redirect(redirectUrl)
    }

    if (data.url) {
      return NextResponse.redirect(data.url)
    }
  } catch (error) {
    const redirectUrl = new URL('/login', origin)
    redirectUrl.searchParams.set(
      'message',
      error instanceof Error ? error.message : 'GitHub sign-in failed.',
    )
    return NextResponse.redirect(redirectUrl)
  }

  const redirectUrl = new URL('/login', origin)
  redirectUrl.searchParams.set('message', 'GitHub sign-in could not start.')
  return NextResponse.redirect(redirectUrl)
}
