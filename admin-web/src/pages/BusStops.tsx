import { useState } from 'react'
import DataTable from '@/components/ui/DataTable'
import useAdminData from '@/hooks/useAdminData'
import RouteFormModal from '@/components/bus-stops/RouteFormModal'

export default function BusStopsPage() {
  const { busStops, loading, error, createRoute } = useAdminData()
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleCreateRoute = async ({
    busStopId,
    name,
    destination,
    scheduleTimes,
  }: {
    busStopId: string
    name: string
    destination: string
    scheduleTimes: string[]
  }) => {
    setSubmitting(true)
    try {
      await createRoute(busStopId, {
        name,
        destination,
        scheduleTimes,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-400">Điểm đón</p>
          <h1 className="text-3xl font-semibold text-white">Quản lý bus stop</h1>
          <p className="text-sm text-slate-400">Danh sách lấy trực tiếp từ API /bus-stops.</p>
        </div>
        <button
          className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/40"
          onClick={() => setModalOpen(true)}
        >
          Thêm tuyến mới
        </button>
      </header>

      {error && <p className="rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200">{error}</p>}

      <DataTable
        data={busStops}
        columns={[
          { header: 'Tên điểm', accessor: 'name' },
          { header: 'Địa chỉ', accessor: 'location' },
          {
            header: 'Tuyến hoạt động',
            accessor: 'routes',
            render: (row) => <span>{row.routes?.length || 0} tuyến</span>,
          },
          {
            header: 'Trạng thái',
            accessor: 'isActive',
            render: (row) => <span>{row.isActive ? 'Đang mở' : 'Tạm dừng'}</span>,
          },
        ]}
        emptyLabel={loading ? 'Đang tải danh sách điểm đón...' : 'Chưa có điểm đón nào.'}
      />

      <RouteFormModal
        open={modalOpen}
        busStops={busStops}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateRoute}
        submitting={submitting}
      />
    </section>
  )
}

