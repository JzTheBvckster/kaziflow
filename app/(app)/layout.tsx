import { redirect } from "next/navigation";

import DashboardShell from "@/src/features/dashboard/DashboardShell";
import { prisma } from "@/src/lib/prisma";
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

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: {
      fullName: true,
      avatarUrl: true,
    },
  });

  const metadataAvatarUrl =
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    null;

  return (
    <DashboardShell
      initialProfile={{
        name:
          profile?.fullName ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "KaziFlow User",
        role: "Workspace captain",
        email: user.email || "Signed in",
        avatarUrl: metadataAvatarUrl || profile?.avatarUrl || null,
      }}
    >
      {children}
    </DashboardShell>
  );
}
