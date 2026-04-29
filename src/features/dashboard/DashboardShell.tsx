"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CommandIcon, LogOut, MoreHorizontal, PanelLeft } from "lucide-react";
import { toast } from "sonner";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";
import { Button } from "@/src/components/ui/button";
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
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/src/components/ui/navigation-menu";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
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
import Marquee from "@/src/components/ui/marquee";

import { feedItems } from "@/src/features/dashboard/data";
import { navItems } from "@/src/features/dashboard/navigation";
import { ThemeProvider } from "@/src/features/dashboard/theme";

export type Profile = {
  name: string;
  role: string;
  email: string;
};

type DashboardShellProps = {
  initialProfile?: Profile;
  children: React.ReactNode;
};

const defaultProfile = {
  name: "Admin User",
  role: "Workspace captain",
  email: "admin@kaziflow.app",
};

export default function DashboardShell({
  initialProfile = defaultProfile,
  children,
}: DashboardShellProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();

  const activePage = useMemo(
    () =>
      navItems.find(
        (item) => item.href !== "/" && pathname.startsWith(item.href),
      ) ?? navItems[0],
    [pathname],
  );

  function goTo(href: string) {
    router.push(href);
  }

  return (
    <ThemeProvider>
      <TooltipProvider>
        <SidebarProvider defaultOpen>
          <main className="neo-shell">
            <Sidebar collapsible="none" className="neo-sidebar">
              <SidebarHeader className="neo-brand">
                <div className="neo-logo">KF</div>
                <div>
                  <p className="font-heading text-xl">KaziFlow</p>
                  <p className="text-sm">Work comic board</p>
                </div>
              </SidebarHeader>

              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarInput placeholder="Find work..." />
                    <SidebarMenu className="mt-3">
                      {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                          item.href === "/"
                            ? pathname === "/"
                            : pathname.startsWith(item.href);

                        return (
                          <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                              isActive={isActive}
                              onClick={() => goTo(item.href)}
                              tooltip={item.label}
                            >
                              <Icon />
                              <span>{item.label}</span>
                            </SidebarMenuButton>
                            {item.label === "Projects" ? (
                              <SidebarMenuBadge>5</SidebarMenuBadge>
                            ) : null}
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                  <SidebarGroupLabel>Live rooms</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <Marquee items={feedItems} />
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>

              <SidebarFooter>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <button className="neo-profile">
                      <Avatar>
                        <AvatarImage
                          src="/favicon.svg"
                          alt={initialProfile.name}
                        />
                        <AvatarFallback>AU</AvatarFallback>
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
              </SidebarFooter>
            </Sidebar>

            <section className="neo-stage">
              <header className="neo-topbar">
                <div className="neo-topbar-left">
                  <SidebarTrigger className="md:hidden">
                    <PanelLeft />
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

                <NavigationMenu className="hidden lg:flex">
                  <NavigationMenuList>
                    {navItems.map((item) => (
                      <NavigationMenuItem key={item.href}>
                        <NavigationMenuLink asChild>
                          <Link className="neo-nav-link" href={item.href}>
                            {item.label}
                          </Link>
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    ))}
                  </NavigationMenuList>
                </NavigationMenu>

                <div className="neo-actions">
                  <Menubar>
                    <MenubarMenu>
                      <MenubarTrigger>
                        <CommandIcon className="size-4" />
                        Command
                      </MenubarTrigger>
                      <MenubarContent>
                        <MenubarItem
                          onClick={() => toast("New task draft opened")}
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
                        <MoreHorizontal />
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
                      <DropdownMenuItem asChild>
                        <Link href="/logout">
                          <LogOut /> Logout
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </header>

              <ScrollArea className="neo-scroll">
                <div className="neo-page">{children}</div>
              </ScrollArea>

              <footer className="neo-footer">
                <span>KaziFlow dashboard shell</span>
                <span>
                  Feature-based UI rebuilt with neobrutalist components
                </span>
              </footer>
            </section>
          </main>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}
