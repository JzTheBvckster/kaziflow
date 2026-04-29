"use client";

import { useMemo, useState } from "react";

import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Toaster } from "@/src/components/ui/sonner";
import { ProductionActionButton } from "@/src/components/production-placeholder";
import { loginUser, registerUser } from "@/src/features/auth/actions";
import {
  AuthShell,
  type AuthMode,
} from "@/src/features/auth/components/AuthShell";
import { SocialPlaceholderButton } from "@/src/features/auth/components/SocialPlaceholderButton";

type AuthPageProps = {
  initialMode: AuthMode;
  message?: string;
};

const authCopy = {
  login: {
    title: "Welcome back",
    subtitle: "Access your workspace and keep the day moving.",
  },
  register: {
    title: "Create workspace",
    subtitle: "Start with a focused place for tasks, owners, and handoffs.",
  },
};

export function AuthPage({ initialMode, message }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const copy = authCopy[mode];

  const form = useMemo(() => {
    if (mode === "register") {
      return <RegisterForm />;
    }

    return <LoginForm />;
  }, [mode]);

  return (
    <>
      <AuthShell
        activeTab={mode}
        title={copy.title}
        subtitle={copy.subtitle}
        message={message}
        onModeChange={setMode}
      >
        <div key={mode} className="auth-form-surface">
          {form}
        </div>
      </AuthShell>
      <Toaster />
    </>
  );
}

function LoginForm() {
  return (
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
      <SocialOptions />
    </form>
  );
}

function RegisterForm() {
  return (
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
        <input id="terms" name="terms" type="checkbox" required />I agree to
        the terms and privacy policy.
      </label>
      <Button className="auth-submit" type="submit">
        Create account
      </Button>
      <p className="auth-fine-print">
        Start with a clean workspace. No credit card required.
      </p>
      <SocialOptions />
    </form>
  );
}

function SocialOptions() {
  return (
    <>
      <div className="auth-divider">or continue with</div>
      <div className="auth-social-grid">
        <SocialPlaceholderButton provider="Google" icon="/social/google.svg" />
        <SocialPlaceholderButton provider="GitHub" icon="/social/github.svg" />
      </div>
    </>
  );
}
