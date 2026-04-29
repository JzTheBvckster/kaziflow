"use client";

import { NeoIcon } from "@/src/components/ui/neo-icon";
import { ThemeProvider, useTheme } from "@/src/features/dashboard/theme";

export type AuthMode = "login" | "register";

type AuthShellProps = {
  activeTab: AuthMode;
  title: string;
  subtitle: string;
  message?: string;
  children: React.ReactNode;
  onModeChange?: (mode: AuthMode) => void;
};

export function AuthShell({
  activeTab,
  title,
  subtitle,
  message,
  children,
  onModeChange,
}: AuthShellProps) {
  return (
    <ThemeProvider>
      <AuthShellContent
        activeTab={activeTab}
        title={title}
        subtitle={subtitle}
        message={message}
        onModeChange={onModeChange}
      >
        {children}
      </AuthShellContent>
    </ThemeProvider>
  );
}

function AuthShellContent({
  activeTab,
  title,
  subtitle,
  message,
  children,
  onModeChange,
}: AuthShellProps) {
  const { isDark, toggleTheme } = useTheme();
  const switchMode = (mode: AuthMode) => {
    onModeChange?.(mode);
  };

  return (
    <main className="auth-layout">
      <button
        className="auth-theme-toggle"
        type="button"
        aria-pressed={isDark}
        onClick={toggleTheme}
      >
        {isDark ? "Light mode" : "Dark mode"}
      </button>

      <section className="auth-brand-panel" aria-label="KaziFlow welcome">
        <div className="auth-brand" aria-label="KaziFlow">
          <span className="auth-brand-mark">
            <NeoIcon name="letterK" size={42} />
          </span>
          <span>KaziFlow</span>
        </div>

        <div className="auth-brand-copy">
          <h1>Work stays visible.</h1>
          <p>
            Bring tasks, approvals, and team handoffs into one clear operating
            view.
          </p>
          <div className="auth-metric-row" aria-label="Workspace highlights">
            <div className="auth-metric">
              <strong>24k</strong>
              <span>tasks coordinated monthly</span>
            </div>
            <div className="auth-metric">
              <strong>98%</strong>
              <span>handoff visibility</span>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-panel" aria-label="Authentication forms">
        <div className="auth-header">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Choose auth form">
          <button
            type="button"
            className="auth-tab-button"
            role="tab"
            aria-selected={activeTab === "login"}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className="auth-tab-button"
            role="tab"
            aria-selected={activeTab === "register"}
            onClick={() => switchMode("register")}
          >
            Sign up
          </button>
        </div>

        {children}

        {message ? <p className="auth-message">{message}</p> : null}
      </section>
    </main>
  );
}
