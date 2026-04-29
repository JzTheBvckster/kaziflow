import type { NeoIconName } from "@/src/components/ui/neo-icon"

export type NavItem = {
  label: string
  href: string
  icon: NeoIconName
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: "layout" },
  { label: "Projects", href: "/projects", icon: "folder" },
  { label: "Team", href: "/team", icon: "apps" },
  { label: "Settings", href: "/settings", icon: "filters" },
]
