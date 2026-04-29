import { MaterialIcon } from './MaterialIcon'

type EmptyStateProps = {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <MaterialIcon name="error" />
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel ? (
        <button type="button" onClick={onAction}>
          <MaterialIcon name="bolt" />
          <span>{actionLabel}</span>
        </button>
      ) : null}
    </div>
  )
}
