import type { LucideIcon } from "lucide-react"
import { AlertCircle, CheckCircle2, FolderKanban, Zap } from "lucide-react"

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
  icon: LucideIcon
}

export const feedItems = [
  "Sprint review locked",
  "4 blockers need owners",
  "Payroll checklist ready",
  "Support queue down 18%",
]

export const stats: StatItem[] = [
  { label: "Active projects", value: "12", detail: "3 launch this week", icon: FolderKanban },
  { label: "Tasks shipped", value: "84", detail: "+18% this sprint", icon: CheckCircle2 },
  { label: "Open blockers", value: "6", detail: "2 need review", icon: AlertCircle },
  { label: "Team capacity", value: "72%", detail: "Healthy load", icon: Zap },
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
  blocked: { label: "Blocked", color: "#ff4d50" },
}

export const teamMembers = [
  { name: "Amina", role: "Ops lead", status: "On track", focus: "Client onboarding" },
  { name: "Leo", role: "Finance", status: "Review", focus: "April payroll" },
  { name: "Noor", role: "Warehouse", status: "Blocked", focus: "Inventory sync" },
  { name: "Maya", role: "Support", status: "Live", focus: "Macro cleanup" },
]

export const teamSignals = [
  { label: "Standups", value: "4", detail: "Two squads today" },
  { label: "Handoffs", value: "7", detail: "Awaiting confirmation" },
  { label: "Coverage", value: "92%", detail: "On-call rotation" },
]
