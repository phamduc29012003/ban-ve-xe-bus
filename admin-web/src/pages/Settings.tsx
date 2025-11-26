import { Save, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react'
import { useState } from 'react'

export default function SettingsPage() {
  const [autoDispatch, setAutoDispatch] = useState(true)
  const [alerts, setAlerts] = useState(false)

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm uppercase tracking-wider text-slate-400">Cấu hình hệ thống</p>
        <h1 className="text-3xl font-semibold text-white">Settings</h1>
        <p className="text-sm text-slate-400">
          Điều chỉnh chính sách vận hành, thông báo và bảo mật.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="text-lg font-semibold text-white">Tự động hóa</h3>
          <p className="text-sm text-slate-400">
            Cho phép hệ thống phân tuyến và điều xe dựa trên real-time occupancy.
          </p>
          <button
            onClick={() => setAutoDispatch((prev) => !prev)}
            className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          >
            {autoDispatch ? (
              <ToggleRight className="h-6 w-6 text-emerald-400" />
            ) : (
              <ToggleLeft className="h-6 w-6 text-slate-400" />
            )}
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Auto dispatch</p>
              <p className="text-xs text-slate-400">
                {autoDispatch ? 'Đang bật' : 'Đang tắt'} - cập nhật mỗi 15 phút
              </p>
            </div>
          </button>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h3 className="text-lg font-semibold text-white">Thông báo khẩn</h3>
          <p className="text-sm text-slate-400">
            Nhận cảnh báo khi tuyến vượt 120% công suất hoặc xảy ra sự cố.
          </p>
          <button
            onClick={() => setAlerts((prev) => !prev)}
            className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          >
            {alerts ? (
              <ToggleRight className="h-6 w-6 text-rose-400" />
            ) : (
              <ToggleLeft className="h-6 w-6 text-slate-400" />
            )}
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Emergency alerts</p>
              <p className="text-xs text-slate-400">
                {alerts ? 'Đang bật cho tất cả admin' : 'Chưa bật'}
              </p>
            </div>
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-brand-300" />
          <div>
            <h3 className="text-lg font-semibold text-white">Chế độ bảo trì</h3>
            <p className="text-sm text-slate-400">
              Dừng toàn bộ booking trong thời gian nâng cấp hệ thống.
            </p>
          </div>
        </div>
        <button className="mt-4 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
          <Save className="mr-2 inline h-4 w-4" />
          Lưu cấu hình
        </button>
      </div>
    </section>
  )
}

