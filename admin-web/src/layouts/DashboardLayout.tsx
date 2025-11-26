import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'

export default function DashboardLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 pb-10 pt-6">
        <Sidebar isOpen={mobileSidebarOpen} onToggle={() => setMobileSidebarOpen((prev) => !prev)} />
        <div className="flex flex-1 flex-col gap-4">
          <TopBar onToggleSidebar={() => setMobileSidebarOpen(true)} />
          <main className="rounded-3xl border border-white/5 bg-white/5 p-6 shadow-2xl shadow-black/40">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

