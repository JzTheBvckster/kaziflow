import { NextResponse } from 'next/server'
import { createClient } from '@/src/lib/supabase/server'

export async function GET(request: Request) {
  const supabase = createClient()
  await supabase.auth.signOut()

  const redirectUrl = new URL('/login', request.url)
  redirectUrl.searchParams.set('message', 'You have been logged out')
  return NextResponse.redirect(redirectUrl)
}
