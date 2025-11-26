import DataTable from '@/components/ui/DataTable'
import useAdminData from '@/hooks/useAdminData'
import { Filter, UserPlus } from 'lucide-react'

export default function UsersPage() {
  const { users } = useAdminData()

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-400">Quản lý người dùng</p>
          <h1 className="text-3xl font-semibold text-white">Users</h1>
          <p className="text-sm text-slate-400">
            Admin, điều hành và khách đặt vé trên hệ thống.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white hover:bg-white/10">
            <Filter className="mr-2 inline h-4 w-4" />
            Bộ lọc
          </button>
          <button className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/40">
            <UserPlus className="mr-2 inline h-4 w-4" />
            Thêm tài khoản
          </button>
        </div>
      </header>

      <DataTable
        data={users as any}
        columns={[
          { header: 'ID', accessor: 'id' },
          { header: 'Họ tên', accessor: 'name' },
          { header: 'Email', accessor: 'email' },
          { header: 'Vai trò', accessor: 'role' },
          { header: 'Trạng thái', accessor: 'status' },
        ]}
      />
    </section>
  )
}

