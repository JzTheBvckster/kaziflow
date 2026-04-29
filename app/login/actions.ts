'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/src/lib/supabase/server'

export async function signInWithEmail(formData: FormData) {
  const email = String(formData.get('email') || '').trim()

  if (!email) {
    redirect('/login?message=Enter your email address')
  }

  const origin = headers().get('origin')
  const supabase = createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    redirect(`/login?message=${encodeURIComponent(error.message)}`)
  }

  redirect('/login?message=Check your email for the login link')
}
