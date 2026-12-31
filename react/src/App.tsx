import { IConfirm, IThemeSwitch, IToast } from '@ispa-tech/element-react'
import { useSyncExternalStore } from 'react'
import AboutPage from './pages/AboutPage'
import MembersPage from './pages/MembersPage'

// Two pages need no router. Add one when you have addresses with parameters.
const pages = [
  { hash: '#/members', label: 'Members', Page: MembersPage },
  { hash: '#/about', label: 'About', Page: AboutPage },
]

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  const current = pages.find((page) => page.hash === hash) ?? pages[0]!

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <p className="font-semibold">Riverside Cycling Club</p>
          <nav aria-label="Main" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            {pages.map((page) => (
              <a
                key={page.hash}
                href={page.hash}
                aria-current={page === current ? 'page' : undefined}
                className="rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover aria-[current=page]:bg-surface-hover aria-[current=page]:font-semibold aria-[current=page]:text-ink"
              >
                {page.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto">
            <IThemeSwitch variant="toggle" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <current.Page />
      </main>
      <IToast />
      <IConfirm />
    </>
  )
}
