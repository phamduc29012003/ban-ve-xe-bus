import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

interface TrendChartProps {
  data: { label: string; value: number }[]
  color?: string
}

export default function TrendChart({ data, color = '#3b82f6' }: TrendChartProps) {
  return (
    <div className="glass-panel h-72 rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Tăng trưởng lượt đặt</h3>
        <p className="text-sm text-slate-400">Theo tuần</p>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="trendColor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="label" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            contentStyle={{
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              color: '#f8fafc',
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#trendColor)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

