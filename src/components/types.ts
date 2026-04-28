import type { FormEvent, ReactNode } from 'react'

export type Tone = 'teal' | 'blue' | 'amber' | 'green' | 'red'

export type NavigationItem = {
  label: string
  href: string
  isActive?: boolean
}

export type Member = {
  name: string
  role: string
  status?: string
}

export type SelectOption = {
  label: string
  value: string
}

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'

export type StatusTone = 'default' | 'success' | 'warning' | 'danger'

export type FormSubmitHandler = (event: FormEvent<HTMLFormElement>) => void

export type PanelAction = ReactNode
