import { useState } from 'react'
import DataTable from '@/components/ui/DataTable'
import { CalendarClock, Download, Edit3, Trash2, Plus } from 'lucide-react'
import TripFormModal from '@/components/trips/TripFormModal'
import { useBookings, Trip } from '@/hooks/useBookings'
import { BookingPayload } from '@/services/api'

export default function BookingsPage() {
  const { bookings, loading, error, createBooking, updateBooking, deleteBooking } = useBookings()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentTrip, setCurrentTrip] = useState<BookingPayload | undefined>(undefined)
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentTrip(undefined)
    setSelectedTripId(null)
    setModalOpen(true)
  }

  const handleSubmit = async (values: BookingPayload, tripId?: string | null) => {
    setSubmitting(true)
    setActionError(null)
    try {
      if (modalMode === 'create') {
        await createBooking(values)
      } else {
        const targetId = tripId || selectedTripId
        if (!targetId) {
          throw new Error('Không tìm thấy chuyến đi để cập nhật')
        }
        await updateBooking(targetId, values)
      }
      setModalOpen(false)
      setSelectedTripId(null)
    } catch (err: any) {
      setActionError(err.message || 'Không thể lưu chuyến đi')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (trip: Trip) => {
    setModalMode('edit')
    setCurrentTrip({
      busStopId: trip.busStopId,
      routeId: trip.routeId,
      scheduleId: trip.scheduleId,
      seatId: trip.seatId,
      seatNumber: trip.seatNumber,
      passengerName: trip.passengerName,
      travelDate: trip.travelDate?.slice(0, 10) || '',
      status: trip.status,
    })
    setSelectedTripId(trip.id)
    setModalOpen(true)
  }

  const handleDelete = async (tripId: string) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa chuyến đi này?')) return
    setSubmitting(true)
    setActionError(null)
    try {
      await deleteBooking(tripId)
    } catch (err: any) {
      setActionError(err.message || 'Không thể xóa chuyến đi')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-400">Lịch đặt vé</p>
          <h1 className="text-3xl font-semibold text-white">Bookings</h1>
          <p className="text-sm text-slate-400">
            Kiểm soát vé, trạng thái và doanh thu từng tuyến.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white hover:bg-white/10">
            <CalendarClock className="mr-2 inline h-4 w-4" />
            Lọc theo lịch
          </button>
          <button className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950">
            <Download className="mr-2 inline h-4 w-4" />
            Xuất báo cáo
          </button>
          <button
            className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/40"
            onClick={openCreateModal}
          >
            <Plus className="mr-2 inline h-4 w-4" />
            Thêm chuyến đi
          </button>
        </div>
      </header>

      {error && <p className="rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200">{error}</p>}
      {actionError && (
        <p className="rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200">{actionError}</p>
      )}

      <DataTable
        data={bookings}
        columns={[
          { header: 'Mã chuyến', accessor: 'id' },
          { header: 'Khách hàng', accessor: 'passengerName' },
          { header: 'Bus Stop', accessor: 'busStopId' },
          { header: 'Route', accessor: 'routeId' },
          { header: 'Lịch', accessor: 'scheduleId' },
          { header: 'Ghế', accessor: 'seatNumber' },
          { header: 'Ngày đi', accessor: 'travelDate' },
          { header: 'Trạng thái', accessor: 'status' },
          {
            header: 'Hành động',
            accessor: 'actions',
            align: 'right',
            render: (row: any) => (
              <div className="flex justify-end gap-2">
                <button
                  className="rounded-full border border-white/10 px-3 py-1 text-xs text-white hover:bg-white/5"
                  onClick={() => handleEdit(row)}
                  disabled={submitting}
                >
                  <Edit3 className="mr-1 inline h-3 w-3" />
                  Sửa
                </button>
                <button
                  className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs text-rose-200 hover:bg-rose-500/20"
                  onClick={() => handleDelete(row.id)}
                  disabled={submitting}
                >
                  <Trash2 className="mr-1 inline h-3 w-3" />
                  Xóa
                </button>
              </div>
            ),
          },
        ]}
        emptyLabel={loading ? 'Đang tải...' : 'Chưa có chuyến đi nào.'}
      />

      <TripFormModal
        open={modalOpen}
        mode={modalMode}
        initialValues={currentTrip}
        onClose={() => {
          setModalOpen(false)
          setActionError(null)
          setCurrentTrip(undefined)
          setSelectedTripId(null)
          setModalMode('create')
        }}
        onSubmit={async (values) => {
          await handleSubmit(values, selectedTripId)
        }}
        submitting={submitting}
      />
    </section>
  )
}

