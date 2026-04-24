import { Outlet, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { RunModal } from '@/components/run-pipeline/run-modal'
import { LayoutDashboard, List, User, Inbox, X, AlertCircle } from 'lucide-react'

export function RootLayout() {
  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: api.health,
    staleTime: 60_000,
  })

  const [healthDismissed, setHealthDismissed] = useState(() =>
    sessionStorage.getItem('healthDismissed') === 'true'
  )
  const [runModalOpen, setRunModalOpen] = useState(false)

  const showBanner = health && !health.ok && !healthDismissed

  function dismissHealth() {
    sessionStorage.setItem('healthDismissed', 'true')
    setHealthDismissed(true)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showBanner && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-start gap-3">
          <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={16} />
          <div className="flex-1 text-sm text-red-700">
            <span className="font-medium">System check failed: </span>
            {Object.entries(health!.checks)
              .filter(([, v]) => !v)
              .map(([k]) => k)
              .join(', ')}
          </div>
          <button onClick={dismissHealth} className="text-red-400 hover:text-red-600">
            <X size={16} />
          </button>
        </div>
      )}

      <header className="border-b bg-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-lg tracking-tight">tailor 🪡</span>
          <nav className="flex items-center gap-1">
            <Link to="/" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors [&.active]:text-foreground [&.active]:bg-muted font-medium">
              <LayoutDashboard size={15} /> Dashboard
            </Link>
            <Link to="/applications" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors [&.active]:text-foreground [&.active]:bg-muted font-medium">
              <List size={15} /> Applications
            </Link>
            <Link to="/profile" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors [&.active]:text-foreground [&.active]:bg-muted font-medium">
              <User size={15} /> Profile
            </Link>
            <Link to="/offers" className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors [&.active]:text-foreground [&.active]:bg-muted font-medium">
              <Inbox size={15} /> Offers
            </Link>
          </nav>
        </div>
        <button
          onClick={() => setRunModalOpen(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
        >
          + New Application
        </button>
      </header>

      <main className="flex-1 px-6 py-6 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>

      <RunModal open={runModalOpen} onOpenChange={setRunModalOpen} />
    </div>
  )
}
