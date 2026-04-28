import type { ReactNode } from 'react'

type PanelProps = {
  eyebrow?: string
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Panel({
  eyebrow,
  title,
  action,
  children,
  className = '',
}: PanelProps) {
  return (
    <article className={`panel ${className}`.trim()}>
      <div className="panel-heading">
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </article>
  )
}
