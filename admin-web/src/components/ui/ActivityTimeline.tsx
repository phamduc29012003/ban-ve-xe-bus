interface Activity {
  id: string
  title: string
  description: string
  time: string
}

interface ActivityTimelineProps {
  items: Activity[]
}

export default function ActivityTimeline({ items }: ActivityTimelineProps) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <h3 className="mb-4 text-lg font-semibold text-white">Nhật ký hệ thống</h3>
      <div className="space-y-4">
        {items.map((activity) => (
          <div key={activity.id} className="flex gap-4">
            <span className="text-xs font-semibold text-brand-300">{activity.time}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{activity.title}</p>
              <p className="text-sm text-slate-400">{activity.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

