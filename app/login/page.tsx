import { loginUser } from "./actions";
import { AuthShell } from "@/src/features/auth/components/AuthShell";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { SocialPlaceholderButton } from "@/src/features/auth/components/SocialPlaceholderButton";
import { ProductionActionButton } from "@/src/components/production-placeholder";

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
      subtitle="Access your workspace and keep the day moving."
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
          <ProductionActionButton className="auth-inline-action">
            Forgot password?
          </ProductionActionButton>
        </div>
        <Button className="auth-submit" type="submit">
          Login to KaziFlow
        </Button>
        <div className="auth-divider">or continue with</div>
        <div className="auth-social-grid">
          <SocialPlaceholderButton provider="Google" icon="/social/google.svg" />
          <SocialPlaceholderButton provider="GitHub" icon="/social/github.svg" />
        </div>
      </form>
    </AuthShell>
  );
}
