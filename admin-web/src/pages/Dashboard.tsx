import DataTable from '@/components/ui/DataTable'
import { useBookings } from '@/hooks/useBookings'

export default function DashboardPage() {
  const { bookings, loading, error } = useBookings()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-wider text-slate-400">Hoạt động</p>
        <h1 className="text-3xl font-semibold text-white">Tổng quan đặt vé</h1>
        <p className="text-sm text-slate-400">Danh sách đồng bộ trực tiếp từ API backend.</p>
      </div>

      {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

      <DataTable
        data={bookings}
        columns={[
          { header: 'Mã chuyến', accessor: 'id' },
          { header: 'Hành khách', accessor: 'passengerName' },
          { header: 'Bus Stop', accessor: 'busStopId' },
          { header: 'Route', accessor: 'routeId' },
          { header: 'Lịch', accessor: 'scheduleId' },
          { header: 'Ghế', accessor: 'seatNumber' },
          { header: 'Ngày đi', accessor: 'travelDate' },
          { header: 'Trạng thái', accessor: 'status' },
        ]}
        emptyLabel={loading ? 'Đang tải dữ liệu...' : 'Chưa có lịch đặt nào.'}
      />
    </div>
  )
}

