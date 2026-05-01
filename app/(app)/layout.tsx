import { redirect } from "next/navigation";
// @ts-ignore
import { ViewTransition } from "react";

import DashboardShell from "@/src/features/dashboard/DashboardShell";
import { createClient } from "@/src/lib/supabase/server";
import { getUserThemePreference } from "@/src/features/dashboard/actions";
import { getWorkspaceContext } from "@/src/features/workspaces/actions";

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

  return (
    <DashboardShell
      initialProfile={{
        name:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "KaziFlow User",
        role: "Workspace captain",
        email: user.email || "Signed in",
        avatarUrl: metadataAvatarUrl,
      }}
      themePreference={themePreference}
      workspaceContext={workspaceContext}
    >
      <ViewTransition name="page-content" default="none">
        {children}
      </ViewTransition>
    </DashboardShell>
  );
}
