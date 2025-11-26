import clsx from 'clsx'
import StatusBadge from './StatusBadge'

export interface Column<T> {
  header: string
  accessor: keyof T | string
  render?: (row: T) => React.ReactNode
  align?: 'left' | 'center' | 'right'
  width?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  emptyLabel?: string
}

export default function DataTable<T>({ data, columns, emptyLabel }: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <table className="w-full table-fixed border-collapse">
        <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-slate-400">
          <tr>
            {columns.map((column) => (
              <th key={column.header} className="px-4 py-3 font-semibold" style={{ width: column.width }}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-400">
                {emptyLabel || 'Không có dữ liệu'}
              </td>
            </tr>
          )}

          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-t border-white/5 text-sm text-slate-200 transition hover:bg-white/5"
            >
              {columns.map((column) => {
                const value =
                  typeof column.accessor === 'string' ? (row as any)[column.accessor] : row[column.accessor]

                if (column.render) {
                  return (
                    <td
                      key={column.header}
                      className={clsx('px-4 py-3', column.align === 'right' && 'text-right')}
                    >
                      {column.render(row)}
                    </td>
                  )
                }

                if (column.accessor === 'status' && typeof value === 'string') {
                  return (
                    <td key={column.header} className="px-4 py-3">
                      <StatusBadge status={value as any} />
                    </td>
                  )
                }

                return (
                  <td
                    key={column.header}
                    className={clsx('px-4 py-3 text-slate-300', column.align === 'right' && 'text-right')}
                  >
                    {value}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

