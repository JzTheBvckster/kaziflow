import { registerUser } from '@/src/features/auth/actions'
import { AuthShell } from '@/src/features/auth/components/AuthShell'
import { Button } from '@/src/components/ui/button'
import { Input } from '@/src/components/ui/input'
import { Label } from '@/src/components/ui/label'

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
          <Label htmlFor="signup-name">Full name</Label>
          <Input
            id="signup-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Amina Wanjiku"
            required
          />
        </div>
        <div className="auth-field-group">
          <Label htmlFor="signup-email">Work email</Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </div>
        <div className="auth-field-group">
          <Label htmlFor="signup-password">Create password</Label>
          <Input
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
        <Button className="auth-submit" type="submit">Create account</Button>
        <p className="auth-fine-print">Start with a clean workspace. No credit card required.</p>
        <div className="auth-divider">or continue with</div>
        <div className="auth-social-grid">
          <Button className="auth-social-button" type="button" variant="neutral">
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#github-icon" />
            </svg>
            <span>GitHub</span>
          </Button>
          <Button className="auth-social-button" type="button" variant="neutral">
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#discord-icon" />
            </svg>
            <span>Discord</span>
          </Button>
          <Button className="auth-social-button" type="button" variant="neutral">
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#x-icon" />
            </svg>
            <span>X</span>
          </Button>
          <Button className="auth-social-button" type="button" variant="neutral">
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#bluesky-icon" />
            </svg>
            <span>Bluesky</span>
          </Button>
        </div>
      </form>
    </AuthShell>
  )
}
