import { NextResponse } from 'next/server'
import { createClient } from '@/src/lib/supabase/server'

function loginRedirect(request: Request, message: string, status = 303) {
  const redirectUrl = new URL('/login', request.url)
  redirectUrl.searchParams.set('message', message)
  return NextResponse.redirect(redirectUrl, status)
}

export async function GET(request: Request) {
  return loginRedirect(request, 'Use the logout button to end your session', 307)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  await supabase.auth.signOut()

  return loginRedirect(request, 'You have been logged out')
}
