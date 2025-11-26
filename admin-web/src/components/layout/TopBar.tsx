import { Menu, Bell, Search, UserRound, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

interface TopBarProps {
  onToggleSidebar: () => void
}

export default function TopBar({ onToggleSidebar }: TopBarProps) {
  const { user, logout } = useAuth()

  return (
    <header className="glass-panel sticky top-4 z-20 flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-200 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Tìm kiếm nhanh..."
            className="w-72 rounded-full border border-white/10 bg-white/5 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-brand-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative rounded-full border border-white/10 bg-white/5 p-2 text-slate-100">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />
        </button>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm">
          <div className="rounded-full bg-brand-500/30 p-2">
            <UserRound className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Xin chào</p>
            <p className="text-sm font-semibold text-white">{user?.name}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>
    </header>
  )
}

