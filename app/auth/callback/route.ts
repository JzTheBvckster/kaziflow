import { NextResponse } from 'next/server'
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

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin))
}
