import { LucideIcon } from 'lucide-react'
import clsx from 'clsx'

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  trend?: {
    label: string
    isPositive: boolean
  }
  icon: LucideIcon
}

export default function StatCard({ title, value, subtitle, trend, icon: Icon }: StatCardProps) {
  return (
    <div className="glass-panel flex flex-col gap-3 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">{title}</p>
          <p className="text-2xl font-semibold text-white">{value}</p>
        </div>
        <span className="rounded-2xl bg-brand-500/20 p-3 text-brand-300">
          <Icon className="h-6 w-6" />
        </span>
      </div>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      {trend && (
        <p
          className={clsx(
            'text-xs font-semibold',
            trend.isPositive ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {trend.label}
        </p>
      )}
    </div>
  )
}

