"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/src/components/ui/menubar";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/src/components/ui/sidebar";
import { Toaster } from "@/src/components/ui/sonner";
import { TooltipProvider } from "@/src/components/ui/tooltip";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/components/ui/avatar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/src/components/ui/hover-card";

import { feedItems } from "@/src/features/dashboard/data";
import { navItems } from "@/src/features/dashboard/navigation";
import { ThemeProvider } from "@/src/features/dashboard/theme";
import { showProductionPlaceholder } from "@/src/components/production-placeholder";

export type Profile = {
  name: string;
  role: string;
  email: string;
  avatarUrl?: string | null;
};

type DashboardShellProps = {
  initialProfile?: Profile;
  children: React.ReactNode;
};

const defaultProfile = {
  name: "Admin User",
  role: "Workspace captain",
  email: "admin@kaziflow.app",
  avatarUrl: null,
};

export default function DashboardShell({
  initialProfile = defaultProfile,
  children,
}: DashboardShellProps) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <SidebarProvider defaultOpen>
          <DashboardShellContent initialProfile={initialProfile}>
            {children}
          </DashboardShellContent>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}

function DashboardShellContent({
  initialProfile,
  children,
}: Required<DashboardShellProps>) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const initials = getInitials(initialProfile.name, initialProfile.email);

  const activePage = useMemo(
    () =>
      navItems.find(
        (item) => item.href !== "/" && pathname.startsWith(item.href),
      ) ?? navItems[0],
    [pathname],
  );

  function closeMobileSidebar() {
    if (isMobile) {
      setOpenMobile(false);
    }
  }

  function goTo(href: string) {
    closeMobileSidebar();
    router.push(href);
  }

  return (
          <main className="neo-shell">
            <Sidebar collapsible="offcanvas" className="neo-sidebar">
              <SidebarHeader className="neo-brand">
                <div className="neo-logo">
                  <NeoIcon name="letterK" size={54} className="neo-logo-icon" />
                </div>
                <div>
                  <p className="font-heading text-xl">KaziFlow</p>
                  <p className="text-sm">Team operations</p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="neutral"
                  className="neo-sidebar-close md:hidden"
                  aria-label="Close menu"
                  onClick={closeMobileSidebar}
                >
                  <NeoIcon name="close" size={18} />
                </Button>
              </SidebarHeader>

              <SidebarContent>
                <SidebarGroup className="neo-sidebar-section">
                  <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="neo-sidebar-menu">
                      {navItems.map((item) => {
                        const isActive =
                          item.href === "/"
                            ? pathname === "/"
                            : pathname.startsWith(item.href);

                        return (
                          <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                              asChild
                              isActive={isActive}
                              tooltip={item.label}
                            >
                              <Link href={item.href} onClick={closeMobileSidebar}>
                                <NeoIcon name={item.icon} size={20} />
                                <span>{item.label}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup className="neo-sidebar-section">
                  <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <div className="neo-sidebar-summary">
                      <div>
                        <span>Active projects</span>
                        <strong>12</strong>
                      </div>
                      <div>
                        <span>Open blockers</span>
                        <strong>6</strong>
                      </div>
                    </div>
                    <ul className="neo-sidebar-feed">
                      {feedItems.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>

              <SidebarFooter>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <button className="neo-profile">
                      <Avatar>
                        <AvatarImage
                          src={
                            initialProfile.avatarUrl ||
                            "/icons/neubrutalism/letter-a.svg"
                          }
                          alt={initialProfile.name}
                        />
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <span>
                        <strong>{initialProfile.name}</strong>
                        <small>{initialProfile.role}</small>
                      </span>
                    </button>
                  </HoverCardTrigger>
                  <HoverCardContent>
                    <p className="font-heading">{initialProfile.email}</p>
                    <p className="text-sm">Authenticated workspace session.</p>
                  </HoverCardContent>
                </HoverCard>
                <Button asChild variant="neutral" className="neo-sidebar-logout">
                  <Link href="/logout" onClick={closeMobileSidebar}>
                    <NeoIcon name="exit" size={18} /> Logout
                  </Link>
                </Button>
              </SidebarFooter>
            </Sidebar>

            <section className="neo-stage">
              <header className="neo-topbar">
                <div className="neo-topbar-left">
                  <SidebarTrigger className="neo-sidebar-trigger lg:hidden">
                    <NeoIcon name="menu" size={20} />
                    <span>Menu</span>
                  </SidebarTrigger>
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link href="/">KaziFlow</Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>{activePage.label}</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>
                </div>

                <div className="neo-actions">
                  <Menubar>
                    <MenubarMenu>
                      <MenubarTrigger>
                        <NeoIcon name="apps" size={18} />
                        <span className="neo-command-label">Command</span>
                      </MenubarTrigger>
                      <MenubarContent>
                        <MenubarItem
                          onClick={showProductionPlaceholder}
                        >
                          New task
                        </MenubarItem>
                        <MenubarItem onClick={() => goTo("/projects")}>
                          Open projects
                        </MenubarItem>
                        <MenubarSeparator />
                        <MenubarItem onClick={() => goTo("/settings")}>
                          Settings
                        </MenubarItem>
                      </MenubarContent>
                    </MenubarMenu>
                  </Menubar>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="neutral"
                        aria-label="Account menu"
                      >
                        <NeoIcon name="menu" size={20} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>
                        {initialProfile.name}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => goTo("/settings")}>
                        Settings
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </header>

              <ScrollArea className="neo-scroll">
                <div className="neo-page">{children}</div>
              </ScrollArea>

              <footer className="neo-footer">
                <span>Copyright 2026 KaziFlow</span>
                <nav className="neo-footer-links" aria-label="Footer links">
                  {["Privacy", "Terms", "Support", "Status"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={showProductionPlaceholder}
                    >
                      {item}
                    </button>
                  ))}
                </nav>
              </footer>
            </section>
          </main>
  );
}

function getInitials(name: string, email: string) {
  const nameParts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (nameParts.length > 0) {
    return nameParts
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  return email.slice(0, 2).toUpperCase();
}
