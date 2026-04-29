import { loginUser } from "./actions";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";

type LoginPageProps = {
  searchParams?: {
    message?: string;
  };
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      activeTab="login"
      title="Welcome back"
      subtitle="Access your workspace or assemble a new KaziFlow account."
      message={searchParams?.message}
    >
      <form action={loginUser} className="auth-form">
        <div className="auth-field-group">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="auth-field-group">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            minLength={6}
          />
        </div>
        <div className="auth-form-row">
          <label className="auth-check" htmlFor="remember">
            <input id="remember" name="remember" type="checkbox" />
            Remember me
          </label>
          <a href="#">Forgot password?</a>
        </div>
        <Button className="auth-submit" type="submit">
          Login to KaziFlow
        </Button>
        <div className="auth-divider">or continue with</div>
        <div className="auth-social-grid">
          <Button
            className="auth-social-button"
            type="button"
            variant="neutral"
          >
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#github-icon" />
            </svg>
            <span>GitHub</span>
          </Button>
          <Button
            className="auth-social-button"
            type="button"
            variant="neutral"
          >
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#discord-icon" />
            </svg>
            <span>Discord</span>
          </Button>
          <Button
            className="auth-social-button"
            type="button"
            variant="neutral"
          >
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#x-icon" />
            </svg>
            <span>X</span>
          </Button>
          <Button
            className="auth-social-button"
            type="button"
            variant="neutral"
          >
            <svg className="auth-social-icon" aria-hidden="true">
              <use href="/icons.svg#bluesky-icon" />
            </svg>
            <span>Bluesky</span>
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
