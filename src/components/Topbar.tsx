import type { SelectOption } from "./types";
import { MaterialIcon } from "./MaterialIcon";

type TopbarProps = {
  title: string;
  subtitle: string;
  profile: {
    name: string;
    role: string;
    email: string;
  };
  isDark: boolean;
  workspaces: SelectOption[];
  selectedWorkspace: string;
  onWorkspaceChange: (workspace: string) => void;
  onToggleTheme: () => void;
  onCreateTask: () => void;
};

export function Topbar({
  title,
  subtitle,
  profile,
  isDark,
  workspaces,
  selectedWorkspace,
  onWorkspaceChange,
  onToggleTheme,
  onCreateTask,
}: TopbarProps) {
  void isDark;
  void workspaces;
  void selectedWorkspace;
  void onWorkspaceChange;
  void onToggleTheme;
  void onCreateTask;

  return (
    <header className="topbar">
      <div className="topbar-title">
        <p className="eyebrow">KaziFlow</p>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="topbar-actions">
        <section className="header-profile" aria-label="Signed in profile">
          <span className="avatar">
            <MaterialIcon name="person" />
          </span>
          <div>
            <strong>{profile.name}</strong>
            <p>{profile.role}</p>
            <small>{profile.email}</small>
          </div>
        </section>
      </div>
    </header>
  );
}
