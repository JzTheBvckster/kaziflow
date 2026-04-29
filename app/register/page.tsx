import { registerUser } from '@/src/features/auth/actions'
import { AuthShell } from '@/src/features/auth/components/AuthShell'

type RegisterPageProps = {
  searchParams?: {
    message?: string
  }
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <AuthShell
      activeTab="register"
      title="Welcome back"
      subtitle="Access your workspace or assemble a new KaziFlow account."
      message={searchParams?.message}
    >
      <form action={registerUser} className="auth-form">
        <div className="auth-field-group">
          <label htmlFor="signup-name">Full name</label>
          <input
            id="signup-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Amina Wanjiku"
            required
          />
        </div>
        <div className="auth-field-group">
          <label htmlFor="signup-email">Work email</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </div>
        <div className="auth-field-group">
          <label htmlFor="signup-password">Create password</label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Use at least 8 characters"
            minLength={8}
            required
          />
        </div>
        <label className="auth-check auth-fine-print" htmlFor="terms">
          <input id="terms" name="terms" type="checkbox" required />
          I agree to the terms and privacy policy.
        </label>
        <button className="auth-submit" type="submit">Create account</button>
        <p className="auth-fine-print">Start with a clean workspace. No credit card required.</p>
      </form>
    </AuthShell>
  )
}
