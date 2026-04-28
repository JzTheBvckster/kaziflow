type ComicIconName =
  | 'brand'
  | 'check'
  | 'close'
  | 'empty'
  | 'google'
  | 'microsoft'
  | 'project'
  | 'task'
  | 'user'

type ComicIconProps = {
  name: ComicIconName
}

export function ComicIcon({ name }: ComicIconProps) {
  return (
    <span className={`comic-icon comic-icon-${name}`} aria-hidden="true">
      {icons[name]}
    </span>
  )
}

const icons: Record<ComicIconName, string> = {
  brand: 'K',
  check: '✓',
  close: '×',
  empty: '!',
  google: 'G',
  microsoft: '▦',
  project: 'P',
  task: 'T',
  user: 'U',
}
