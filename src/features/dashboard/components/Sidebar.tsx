import type { NavigationItem } from './types'

type SidebarProps = {
  items: NavigationItem[]
  profileOptions: NavigationItem[]
  onNavigate: (href: string) => void
}

export function Sidebar({ items, profileOptions, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand" aria-label="KaziFlow">
        <span className="brand-mark">K</span>
        <span>KaziFlow</span>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            className={item.isActive ? 'is-active' : undefined}
            type="button"
            onClick={() => onNavigate(item.href)}
            key={item.label}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <section className="sidebar-profile" aria-label="Profile options">
        <p className="eyebrow">Profile</p>
        <div className="sidebar-profile-options">
          {profileOptions.map((option) => (
            <button type="button" onClick={() => onNavigate(option.href)} key={option.label}>
              {option.label}
            </button>
          ))}
        </div>
      </section>
    </aside>
  )
}
