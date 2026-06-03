import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import { useAuth } from '../hooks/useAuth'

export default function Layout() {
  const { signOut, user } = useAuth()

  return (
    <div className="min-h-screen safe-bottom">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">ФинТрекер</h1>
          <button
            onClick={signOut}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            title={user?.email ?? ''}
          >
            Выйти
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  )
}
