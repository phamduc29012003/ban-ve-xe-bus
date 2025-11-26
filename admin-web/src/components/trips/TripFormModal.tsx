import { useState, useEffect } from 'react'
import { BookingPayload } from '@/services/api'

interface TripFormModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: Partial<BookingPayload>
  onClose: () => void
  onSubmit: (values: BookingPayload) => Promise<void>
  submitting: boolean
}

const defaultValues: BookingPayload = {
  busStopId: '',
  routeId: '',
  scheduleId: '',
  seatId: '',
  seatNumber: '',
  passengerName: '',
  travelDate: '',
  status: 'confirmed',
}

export default function TripFormModal({
  open,
  mode,
  initialValues,
  onClose,
  onSubmit,
  submitting,
}: TripFormModalProps) {
  const [form, setForm] = useState<BookingPayload>(defaultValues)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialValues) {
      setForm({ ...defaultValues, ...initialValues })
    } else {
      setForm(defaultValues)
    }
  setError(null)
  }, [initialValues, open])

  if (!open) return null

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    try {
      await onSubmit(form)
    } catch (err: any) {
      setError(err.message || 'Không thể lưu chuyến đi')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">
              {mode === 'create' ? 'Thêm' : 'Cập nhật'} chuyến đi
            </p>
            <h3 className="text-2xl font-semibold text-white">
              {mode === 'create' ? 'Tạo chuyến đi mới' : 'Chỉnh sửa chuyến đi'}
            </h3>
          </div>
          <button className="text-slate-400 hover:text-white" onClick={onClose}>
            Đóng
          </button>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Bus Stop ID</label>
            <input
              name="busStopId"
              value={form.busStopId}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="BS-001"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Route ID</label>
            <input
              name="routeId"
              value={form.routeId}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="R-001"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Schedule ID</label>
            <input
              name="scheduleId"
              value={form.scheduleId}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="SC-001"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Seat ID</label>
            <input
              name="seatId"
              value={form.seatId}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="ST-01"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Số ghế</label>
            <input
              name="seatNumber"
              value={form.seatNumber}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="A03"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Hành khách</label>
            <input
              name="passengerName"
              value={form.passengerName}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="Nguyễn Văn A"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Ngày đi</label>
            <input
              name="travelDate"
              type="date"
              value={form.travelDate}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Trạng thái</label>
            <select
              name="status"
              value={form.status || 'confirmed'}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
            >
              <option value="confirmed">Đã xác nhận</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>

          {error && (
            <div className="md:col-span-2 rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-white hover:bg-white/5"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-brand-500 px-6 py-2 text-sm font-semibold text-white shadow-brand-500/40 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:bg-brand-500/60"
            >
              {submitting ? 'Đang lưu...' : mode === 'create' ? 'Tạo chuyến' : 'Cập nhật'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

