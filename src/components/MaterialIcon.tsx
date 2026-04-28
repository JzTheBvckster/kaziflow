type MaterialIconProps = {
  name: string
}

export function MaterialIcon({ name }: MaterialIconProps) {
  return (
    <span className="material-symbols-outlined material-icon" aria-hidden="true">
      {name}
    </span>
  )
}
