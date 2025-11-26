import clsx from 'clsx'

interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'pending' | 'cancelled' | 'completed' | 'confirmed'
}

const statusMap: Record<StatusBadgeProps['status'], string> = {
  active: 'bg-emerald-500/20 text-emerald-300',
  inactive: 'bg-slate-500/20 text-slate-300',
  pending: 'bg-amber-400/20 text-amber-300',
  cancelled: 'bg-rose-500/20 text-rose-300',
  completed: 'bg-sky-500/20 text-sky-300',
  confirmed: 'bg-emerald-500/20 text-emerald-200',
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={clsx('rounded-full px-3 py-1 text-xs font-semibold', statusMap[status])}>
      {status}
    </span>
  )
}

