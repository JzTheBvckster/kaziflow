import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { requiredEnv, supabasePublishableKey } from '@/src/lib/env'

type ResponseCookie = {
  name: string
  value: string
  options: CookieOptions
}

export async function updateSession(request: NextRequest) {
  let cookiesToSet: ResponseCookie[] = []
  let headersToSet: Record<string, string> = {}

  let response = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    requiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
    supabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookies, headers = {}) {
          cookiesToSet = cookies
          headersToSet = headers
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
          Object.entries(headersToSet).forEach(([key, value]) => {
            response.headers.set(key, value)
          })
        },
      },
    },
  )

  await supabase.auth.getClaims()

  return response
}
