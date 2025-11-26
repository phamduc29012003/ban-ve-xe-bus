import { useEffect, useState } from 'react'

interface RouteFormModalProps {
  open: boolean
  busStops: { id?: string; _id?: string; name: string }[]
  onClose: () => void
  onSubmit: (payload: {
    busStopId: string
    name: string
    destination: string
    scheduleTimes: string[]
  }) => Promise<void>
  submitting: boolean
}

export default function RouteFormModal({
  open,
  busStops,
  onClose,
  onSubmit,
  submitting,
}: RouteFormModalProps) {
  const [busStopId, setBusStopId] = useState('')
  const [name, setName] = useState('')
  const [destination, setDestination] = useState('')
  const [scheduleInput, setScheduleInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && busStops.length > 0) {
      setBusStopId((busStops[0]._id as string) || busStops[0].id || '')
    }
    if (!open) {
      setName('')
      setDestination('')
      setScheduleInput('')
      setError(null)
    }
  }, [open, busStops])

  if (!open) return null

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!busStopId) {
      setError('Vui lòng chọn điểm đón')
      return
    }
    if (!name.trim() || !destination.trim()) {
      setError('Tên tuyến và điểm đến là bắt buộc')
      return
    }

    setError(null)
    const scheduleTimes = scheduleInput
      .split('\n')
      .map((time) => time.trim())
      .filter(Boolean)

    try {
      await onSubmit({
        busStopId,
        name: name.trim(),
        destination: destination.trim(),
        scheduleTimes,
      })
      onClose()
    } catch (err: any) {
      setError(err.message || 'Không thể tạo tuyến mới')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">Thêm tuyến mới</p>
            <h3 className="text-2xl font-semibold text-white">Tạo tuyến & điểm đến</h3>
          </div>
          <button className="text-slate-400 hover:text-white" onClick={onClose}>
            Đóng
          </button>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm text-slate-300">Chọn điểm đón</label>
            <select
              value={busStopId}
              onChange={(event) => setBusStopId(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white"
            >
              {busStops.map((stop) => (
                <option key={stop._id || stop.id} value={(stop._id as string) || (stop.id as string)}>
                  {stop.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Tên tuyến</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="Tuyến 01"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Điểm đến</label>
            <input
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="Gà Văn Quán"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm text-slate-300">Giờ chạy (mỗi dòng một giờ)</label>
            <textarea
              value={scheduleInput}
              onChange={(event) => setScheduleInput(event.target.value)}
              className="h-32 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"
              placeholder="05:30&#10;06:00&#10;06:30"
            />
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
              {submitting ? 'Đang tạo...' : 'Tạo tuyến'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

