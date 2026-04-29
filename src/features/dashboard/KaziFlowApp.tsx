'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ConfirmDialog, Footer, Sidebar, Topbar } from './components'
import { DashboardPage } from './views/DashboardPage'
import { ProjectDetailPage } from './views/ProjectDetailPage'
import { ProjectsPage } from './views/ProjectsPage'
import { SettingsPage } from './views/SettingsPage'
import { TaskDetailPage } from './views/TaskDetailPage'
import { TeamPage } from './views/TeamPage'
import { WorkspacesPage } from './views/WorkspacesPage'

const workspaces = [
  { label: 'Growth Team', value: 'growth' },
  { label: 'Operations', value: 'ops' },
  { label: 'Finance Desk', value: 'finance' },
  { label: 'Field Teams', value: 'field' },
]

const defaultProfile = {
  name: 'Admin User',
  role: 'Workspace captain',
  email: 'admin@kaziflow.app',
}

const profileOptions = [
  { label: 'Edit profile', href: '/settings' },
  { label: 'Settings', href: '/settings' },
  { label: 'Notifications', href: '/settings' },
  { label: 'Log out', href: '/logout' },
]

const projectSummaries = [
  { label: 'Active projects', value: '12', detail: '3 launching this week', tone: 'teal' as const },
  { label: 'Tasks completed', value: '84', detail: '+18% from last sprint', tone: 'blue' as const },
  { label: 'Open blockers', value: '6', detail: '2 need owner review', tone: 'amber' as const },
  { label: 'Team capacity', value: '72%', detail: 'Healthy workload', tone: 'green' as const },
]

const featuredProjects = [
  {
    id: 'operations-hub',
    title: 'Operations Hub',
    owner: 'Amara leads delivery',
    dueDate: 'Due May 3',
    progress: 82,
    status: 'On track',
    priority: 'High' as const,
  },
  {
    id: 'client-portal',
    title: 'Client Portal',
    owner: 'Noor owns QA',
    dueDate: 'Due May 8',
    progress: 64,
    status: 'In review',
    priority: 'Urgent' as const,
  },
  {
    id: 'finance-desk',
    title: 'Finance Desk',
    owner: 'Leo owns rollout',
    dueDate: 'Due May 12',
    progress: 46,
    status: 'Planning',
    priority: 'Medium' as const,
  },
]

const recentTasks = [
  {
    id: 'supplier-onboarding',
    title: 'Finalize supplier onboarding flow',
    project: 'Operations Hub',
    owner: 'Amara',
    status: 'In review',
    priority: 'High' as const,
  },
  {
    id: 'payroll-checklist',
    title: 'Draft April payroll checklist',
    project: 'Finance Desk',
    owner: 'Leo',
    status: 'Today',
    priority: 'Medium' as const,
  },
  {
    id: 'mobile-invites',
    title: 'QA mobile invite experience',
    project: 'Client Portal',
    owner: 'Noor',
    status: 'Blocked',
    priority: 'Urgent' as const,
  },
]

const overdueTasks = [
  {
    id: 'vendor-contracts',
    title: 'Approve vendor contract updates',
    project: 'Legal Ops',
    owner: 'Maya',
    status: 'Late',
    priority: 'Urgent' as const,
    meta: '2 days late',
  },
  {
    id: 'inventory-report',
    title: 'Send warehouse inventory report',
    project: 'Field Teams',
    owner: 'Ibrahim',
    status: 'Late',
    priority: 'High' as const,
    meta: '1 day late',
  },
  {
    id: 'training-schedule',
    title: 'Confirm rollout training schedule',
    project: 'Enablement',
    owner: 'Achieng',
    status: 'Late',
    priority: 'Medium' as const,
    meta: '4 days late',
  },
]

const allTasks = [...recentTasks, ...overdueTasks]

const teamMembers = [
  { name: 'Maya', role: 'Project lead', status: 'Online' },
  { name: 'Ibrahim', role: 'Operations owner', status: 'Focus' },
  { name: 'Achieng', role: 'Finance coordinator', status: 'Online' },
  { name: 'Daniel', role: 'Enablement lead', status: 'Away' },
]

type AppProps = {
  initialProfile?: {
    name: string
    role: string
    email: string
  }
}

function KaziFlowApp({ initialProfile = defaultProfile }: AppProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [theme, setTheme] = useState<'dark' | 'light'>('light')
  const [selectedWorkspace, setSelectedWorkspace] = useState('growth')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const currentPath = pathname || '/'

  useEffect(() => {
    const savedTheme = localStorage.getItem('kaziflow-theme')

    if (savedTheme === 'dark' || savedTheme === 'light') {
      setTheme(savedTheme)
      return
    }

    setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('kaziflow-theme', theme)
  }, [theme])

  const isDark = theme === 'dark'
  const selectedWorkspaceLabel =
    workspaces.find((workspace) => workspace.value === selectedWorkspace)?.label ??
    'Growth Team'
  const route = getRoute(currentPath)
  const pageMeta = getPageMeta(route)
  const navItems = useMemo(
    () =>
      [
        { label: 'Dashboard', href: '/' },
        { label: 'Workspaces', href: '/workspaces' },
        { label: 'Projects', href: '/projects' },
        { label: 'Team', href: '/team' },
        { label: 'Settings', href: '/settings' },
      ].map((item) => ({
        ...item,
        isActive:
          item.href === '/'
            ? route.name === 'dashboard'
            : currentPath === item.href || currentPath.startsWith(`${item.href}/`),
      })),
    [currentPath, route.name],
  )

  function navigate(href: string) {
    router.push(href)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleDemoSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsConfirmOpen(true)
  }

  return (
    <main className="app-shell">
      <Topbar
        title={pageMeta.title}
        subtitle={pageMeta.subtitle}
        profile={initialProfile}
        isDark={isDark}
        workspaces={workspaces}
        selectedWorkspace={selectedWorkspace}
        onWorkspaceChange={setSelectedWorkspace}
        onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
        onCreateTask={() => navigate('/tasks/supplier-onboarding')}
      />

      <div className="app-frame">
        <Sidebar
          items={navItems}
          profileOptions={profileOptions}
          onNavigate={navigate}
        />

        <section className="dashboard">{renderRoute(route, navigate, handleDemoSubmit)}</section>
      </div>

      <Footer workspace={selectedWorkspaceLabel} onNavigate={navigate} />

      <ConfirmDialog
        open={isConfirmOpen}
        title="Confirm action"
        message="This demo action shows the reusable confirm dialog in the KaziFlow theme."
        confirmLabel="Confirm"
        cancelLabel="Dismiss"
        onConfirm={() => setIsConfirmOpen(false)}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </main>
  )
}

function renderRoute(
  route: Route,
  navigate: (href: string) => void,
  handleDemoSubmit: (event: FormEvent<HTMLFormElement>) => void,
) {
  if (route.name === 'workspaces') {
    return <WorkspacesPage workspaces={workspaces} />
  }

  if (route.name === 'projects') {
    return (
      <ProjectsPage
        projects={featuredProjects}
        members={teamMembers}
        onNavigate={navigate}
        onSubmit={handleDemoSubmit}
      />
    )
  }

  if (route.name === 'project-detail') {
    return (
      <ProjectDetailPage
        project={featuredProjects.find((project) => project.id === route.projectId)}
        tasks={allTasks}
        members={teamMembers}
        onSubmit={handleDemoSubmit}
      />
    )
  }

  if (route.name === 'task-detail') {
    return <TaskDetailPage task={allTasks.find((task) => task.id === route.taskId)} />
  }

  if (route.name === 'team') {
    return <TeamPage members={teamMembers} />
  }

  if (route.name === 'settings') {
    return <SettingsPage />
  }

  return (
    <DashboardPage
      summaries={projectSummaries}
      projects={featuredProjects}
      recentTasks={recentTasks}
      overdueTasks={overdueTasks}
      teamMembers={teamMembers}
    />
  )
}

type Route =
  | { name: 'dashboard' }
  | { name: 'workspaces' }
  | { name: 'projects' }
  | { name: 'project-detail'; projectId: string }
  | { name: 'task-detail'; taskId: string }
  | { name: 'team' }
  | { name: 'settings' }

function getRoute(path: string): Route {
  const parts = path.split('/').filter(Boolean)

  if (parts[0] === 'workspaces') return { name: 'workspaces' }
  if (parts[0] === 'projects' && parts[1]) return { name: 'project-detail', projectId: parts[1] }
  if (parts[0] === 'projects') return { name: 'projects' }
  if (parts[0] === 'tasks' && parts[1]) return { name: 'task-detail', taskId: parts[1] }
  if (parts[0] === 'team') return { name: 'team' }
  if (parts[0] === 'settings') return { name: 'settings' }

  return { name: 'dashboard' }
}

function getPageMeta(route: Route) {
  if (route.name === 'workspaces') {
    return { title: 'Workspaces', subtitle: 'Switch rooms, compare squads, and keep each lane tidy.' }
  }

  if (route.name === 'projects') {
    return { title: 'Projects', subtitle: 'Scan active launches and jump into the work that matters.' }
  }

  if (route.name === 'project-detail') {
    return { title: 'Project detail', subtitle: 'Milestones, ownership, and task momentum in one view.' }
  }

  if (route.name === 'task-detail') {
    return { title: 'Task detail', subtitle: 'Focus on one assignment and its next action.' }
  }

  if (route.name === 'team') {
    return { title: 'Team', subtitle: 'See who is active, focused, or ready for handoff.' }
  }

  if (route.name === 'settings') {
    return { title: 'Settings', subtitle: 'Tune your account, workspace, and notification defaults.' }
  }

  return { title: 'Dashboard', subtitle: 'Track the work that needs your attention right now.' }
}

export default KaziFlowApp
