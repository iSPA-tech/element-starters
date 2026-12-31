import { IButton, IConfirm, IDrawer, IToast } from '@ispa-tech/element-react/styled'
import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AppIcon from './components/AppIcon'
import MainMenu from './components/MainMenu'
import MembersPage from './pages/MembersPage'
import OverviewPage from './pages/OverviewPage'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
        {/* The menu stands beside the page on a wide screen and opens from the left on a phone. */}
        <aside className="sticky top-0 flex h-dvh flex-col gap-6 border-r border-border bg-surface p-4 max-md:hidden">
          <p className="px-3 pt-2 font-semibold">Riverside Cycling Club</p>
          <MainMenu />
        </aside>
        <div className="min-w-0">
          <header className="flex items-center gap-2 border-b border-border bg-surface px-4 py-2 md:hidden">
            <IButton variant="text" aria-label="Open the menu" icon={<AppIcon name="menu" />} onClick={() => setMenuOpen(true)} />
            <p className="font-semibold">Riverside Cycling Club</p>
          </header>
          <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/members" element={<MembersPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>

      <IDrawer open={menuOpen} onClose={closeMenu} placement="left" width={280} title="Riverside Cycling Club">
        <div className="flex h-full flex-col">
          <MainMenu onNavigate={closeMenu} />
        </div>
      </IDrawer>
      {/* The hosts of `message` and `confirm`. Without them nothing is shown. */}
      <IToast />
      <IConfirm />
    </>
  )
}
