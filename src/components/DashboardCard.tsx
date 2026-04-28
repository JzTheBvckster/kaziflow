import type { Tone } from './types'

type DashboardCardProps = {
  label: string
  value: string
  detail: string
  tone?: Tone
}

export function DashboardCard({
  label,
  value,
  detail,
  tone = 'teal',
}: DashboardCardProps) {
  return (
    <article className={`dashboard-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}
