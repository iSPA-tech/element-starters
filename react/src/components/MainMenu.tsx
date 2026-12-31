import { IThemeSwitch } from '@ispa-tech/element-react/styled'
import { NavLink } from 'react-router'
import AppIcon from './AppIcon'

// A new page: add it here and in src/App.tsx.
const pages = [
  { to: '/', label: 'Overview', icon: 'overview' },
  { to: '/members', label: 'Members', icon: 'members' },
] as const

export default function MainMenu({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-between gap-6">
      <nav aria-label="Main" className="flex flex-col gap-1">
        {pages.map((page) => (
          <NavLink
            key={page.to}
            to={page.to}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary-ink"
          >
            <AppIcon name={page.icon} />
            {page.label}
          </NavLink>
        ))}
      </nav>
      <div>
        <IThemeSwitch />
      </div>
    </div>
  )
}
