import { redirect } from "next/navigation";

import DashboardShell from "@/src/features/dashboard/DashboardShell";
import { createClient } from "@/src/lib/supabase/server";
import { getUserThemePreference } from "@/src/features/dashboard/actions";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";
import { formatRoleLabel } from "@/src/lib/utils";

export const dynamic = "force-dynamic";

type AppLayoutProps = {
  children: React.ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [workspaceContext, themePreference] = await Promise.all([
    getWorkspaceContext(),
    getUserThemePreference(),
  ]);
  const metadataAvatarUrl =
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    null;
  const activeRole = workspaceContext.activeWorkspace?.role;
  const roleLabel = activeRole ? formatRoleLabel(activeRole) : "No active workspace";

  return (
    <DashboardShell
      initialProfile={{
        name:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "KaziFlow User",
        role: roleLabel,
        email: user.email || "Signed in",
        avatarUrl: metadataAvatarUrl,
      }}
      themePreference={themePreference}
      workspaceContext={workspaceContext}
    >
      {children}
    </DashboardShell>
  );
}
