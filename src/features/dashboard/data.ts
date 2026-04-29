import type { NeoIconName } from "@/src/components/ui/neo-icon"

export type WorkRow = {
  task: string
  owner: string
  status: "Live" | "Review" | "Blocked" | "Ready"
  priority: "Low" | "Medium" | "High"
}

export type StatItem = {
  label: string
  value: string
  detail: string
  icon: NeoIconName
}

export const feedItems = [
  "Sprint review locked",
  "4 blockers need owners",
  "Payroll checklist ready",
  "Support queue down 18%",
]

export const stats: StatItem[] = [
  { label: "Active projects", value: "12", detail: "3 launch this week", icon: "folder" },
  { label: "Tasks shipped", value: "84", detail: "+18% this sprint", icon: "check" },
  { label: "Open blockers", value: "6", detail: "2 need review", icon: "attention" },
  { label: "Team capacity", value: "72%", detail: "Healthy load", icon: "analytics" },
]

export const workRows: WorkRow[] = [
  { task: "Client onboarding issue map", owner: "Amina", status: "Live", priority: "High" },
  { task: "April payroll approval", owner: "Leo", status: "Review", priority: "Medium" },
  { task: "Field inventory sync", owner: "Noor", status: "Blocked", priority: "High" },
  { task: "Support macro cleanup", owner: "Maya", status: "Ready", priority: "Low" },
  { task: "Workspace permissions audit", owner: "Kai", status: "Live", priority: "Medium" },
]

export const projectOptions = [
  { label: "Operations Hub", value: "operations" },
  { label: "Client Portal", value: "client" },
  { label: "Finance Desk", value: "finance" },
]

export const chartData = [
  { day: "Mon", done: 18, blocked: 4 },
  { day: "Tue", done: 24, blocked: 5 },
  { day: "Wed", done: 20, blocked: 3 },
  { day: "Thu", done: 31, blocked: 6 },
  { day: "Fri", done: 28, blocked: 2 },
]

export const chartConfig = {
  done: { label: "Done", color: "var(--main)" },
  blocked: { label: "Blocked", color: "var(--danger)" },
}

export const teamMembers = [
  { name: "Amina", role: "Ops lead", status: "On track", focus: "Client onboarding" },
  { name: "Leo", role: "Finance", status: "Review", focus: "April payroll" },
  { name: "Noor", role: "Warehouse", status: "Blocked", focus: "Inventory sync" },
  { name: "Maya", role: "Support", status: "Live", focus: "Macro cleanup" },
]

export const teamSignals = [
  { label: "Standups", value: "4", detail: "Two teams today" },
  { label: "Handoffs", value: "7", detail: "Awaiting confirmation" },
  { label: "Coverage", value: "92%", detail: "On-call rotation" },
]
