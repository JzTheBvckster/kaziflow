import { redirect } from "next/navigation";

import DashboardShell from "@/src/features/dashboard/DashboardShell";
import { createClient } from "@/src/lib/supabase/server";

export const dynamic = "force-dynamic";

type AppLayoutProps = {
  children: React.ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardShell
      initialProfile={{
        name:
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "KaziFlow User",
        role: "Workspace captain",
        email: user.email || "Signed in",
      }}
    >
      {children}
    </DashboardShell>
  );
}
