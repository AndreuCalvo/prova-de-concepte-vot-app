import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

interface MainLayoutProps {
  userName?: string
  userAvatar?: string
  onLogout?: () => void
}

export function MainLayout({
  userName,
  userAvatar,
  onLogout,
}: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden border-r bg-background transition-all duration-300 lg:block',
          sidebarOpen ? 'w-64' : 'w-0'
        )}
      >
        {sidebarOpen && <Sidebar />}
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          userName={userName}
          userAvatar={userAvatar}
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-4 md:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

