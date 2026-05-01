'use server'

import { redirect } from 'next/navigation'
import { prisma } from '@/src/lib/prisma'
import { createClient } from '@/src/lib/supabase/server'

function getField(formData: FormData, name: string) {
  return String(formData.get(name) || '').trim()
}

function authRedirect(path: string, message: string): never {
  redirect(`${path}?message=${encodeURIComponent(message)}`)
}

type ProfileInput = {
  id: string
  email: string
  fullName?: string | null
  avatarUrl?: string | null
}

async function syncProfile({ id, email, fullName, avatarUrl }: ProfileInput) {
  try {
    await prisma.profile.upsert({
      where: { id },
      create: {
        id,
        email,
        fullName,
        avatarUrl,
      },
      update: {
        email,
        fullName: fullName || undefined,
        avatarUrl: avatarUrl || undefined,
      },
    })
  } catch (error) {
    console.error('Profile sync failed after auth. Check DATABASE_URL and DIRECT_URL.', error)
  }
}

export async function registerUser(formData: FormData) {
  const fullName = getField(formData, 'fullName')
  const email = getField(formData, 'email')
  const password = getField(formData, 'password')

  if (!fullName || !email || !password) {
    authRedirect('/register', 'Enter your name, email, and password')
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  })

  if (error) {
    authRedirect('/register', error.message)
  }

  if (data.user) {
    await syncProfile({
      id: data.user.id,
      email,
      fullName,
    })
  }

  if (!data.session) {
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      authRedirect(
        '/register',
        'Account created, but this project requires email confirmation before entering the app.',
      )
    }

    if (signInData.user) {
      await syncProfile({
        id: signInData.user.id,
        email: signInData.user.email || email,
        fullName: signInData.user.user_metadata?.full_name || fullName,
        avatarUrl:
          signInData.user.user_metadata?.avatar_url ||
          signInData.user.user_metadata?.picture ||
          null,
      })
    }
  }

  redirect('/')
}

export async function loginUser(formData: FormData) {
  const email = getField(formData, 'email')
  const password = getField(formData, 'password')

  if (!email || !password) {
    authRedirect('/login', 'Enter your email and password')
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    authRedirect('/login', error.message)
  }

  if (data.user) {
    await syncProfile({
      id: data.user.id,
      email: data.user.email || email,
      fullName: data.user.user_metadata?.full_name || null,
      avatarUrl:
        data.user.user_metadata?.avatar_url ||
        data.user.user_metadata?.picture ||
        null,
    })
  }

  redirect('/')
}

export async function logoutUser() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login?message=You have been logged out')
}
