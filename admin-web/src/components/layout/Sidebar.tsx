import { NavLink } from 'react-router-dom'
import { Bus, CalendarClock, Gauge, Map, X } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/dashboard', icon: Gauge, label: 'Tổng quan' },
  { to: '/bus-stops', icon: Map, label: 'Điểm đón' },
  { to: '/bookings', icon: CalendarClock, label: 'Lịch đặt' },
]

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const renderNavLinks = (closeOnClick?: boolean) =>
    navItems.map(({ to, icon: Icon, label }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all',
            isActive
              ? 'bg-brand-500/20 text-white shadow-[0_8px_30px_rgb(59,130,246,0.35)]'
              : 'text-slate-400 hover:bg-white/5'
          )
        }
        onClick={() => {
          if (closeOnClick) onToggle()
        }}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </NavLink>
    ))

  const sidebarContent = (
    <>
      <div className="mb-8 flex items-center gap-2 text-sm font-semibold text-slate-300">
        <Bus className="h-6 w-6 text-brand-400" />
        <span>BusStop Admin</span>
      </div>
      <nav className="flex flex-1 flex-col gap-2">{renderNavLinks(isOpen)}</nav>
      <div className="mt-auto rounded-xl bg-white/5 p-3 text-xs text-slate-400">
        <p className="font-semibold text-white">Sẵn sàng vận hành</p>
        <p>Quản lý toàn bộ hệ thống bus-stop từ một nơi.</p>
      </div>
    </>
  )

  return (
    <>
      <aside className="glass-panel sticky top-4 hidden h-[calc(100vh-2rem)] w-64 flex-col px-4 py-6 lg:flex">
        {sidebarContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden" onClick={onToggle}>
          <div
            className="glass-panel absolute inset-y-0 left-0 flex w-72 flex-col px-5 py-6"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-300" onClick={onToggle}>
              <X className="h-5 w-5" />
              Đóng
            </button>
            <nav className="flex flex-1 flex-col gap-2">{renderNavLinks(true)}</nav>
          </div>
        </div>
      )}
    </>
  )
}

