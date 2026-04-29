"use client";

import Link from "next/link";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import { ThemeProvider, useTheme } from "@/src/features/dashboard/theme";

type AuthShellProps = {
  activeTab: "login" | "register";
  title: string;
  subtitle: string;
  message?: string;
  children: React.ReactNode;
};

export function AuthShell({
  activeTab,
  title,
  subtitle,
  message,
  children,
}: AuthShellProps) {
  return (
    <ThemeProvider>
      <AuthShellContent
        activeTab={activeTab}
        title={title}
        subtitle={subtitle}
        message={message}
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
}: AuthShellProps) {
  const { isDark, toggleTheme } = useTheme();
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
          <h1>Ready for action.</h1>
          <p>
            Punch through scattered tasks, approvals, and team handoffs from one
            bold command center.
          </p>
          <div className="auth-metric-row" aria-label="Workspace highlights">
            <div className="auth-metric">
              <strong>24k</strong>
              <span>missions coordinated monthly</span>
            </div>
            <div className="auth-metric">
              <strong>98%</strong>
              <span>visibility across squads</span>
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
          <Link
            className="auth-tab-button"
            href="/login"
            role="tab"
            aria-selected={activeTab === "login"}
          >
            Login
          </Link>
          <Link
            className="auth-tab-button"
            href="/register"
            role="tab"
            aria-selected={activeTab === "register"}
          >
            Sign up
          </Link>
        </div>

        {children}

        {message ? <p className="auth-message">{message}</p> : null}
      </section>
    </main>
  );
}
