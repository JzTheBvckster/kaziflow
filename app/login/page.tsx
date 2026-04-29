import { signInWithEmail } from './actions'
import { Button } from '@/src/components/ui/button'

type LoginPageProps = {
  searchParams?: {
    message?: string
  }
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="login-heading">
        <div>
          <p className="eyebrow">KaziFlow</p>
          <h1 id="login-heading">Sign in</h1>
          <p className="auth-copy">Use your Supabase email magic link to open the workspace.</p>
        </div>

        <form action={signInWithEmail} className="comic-form">
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </label>
          <Button type="submit">Send magic link</Button>
        </form>

        {searchParams?.message ? <p className="auth-message">{searchParams.message}</p> : null}
      </section>
    </main>
  )
}
