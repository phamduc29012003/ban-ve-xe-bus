import { useCallback, useEffect, useState } from 'react'
import { AdminAPI, BusStopRoutePayload } from '@/services/api'
import { busStops as fallbackBusStops } from '@/data/mock'
import { useAuth } from '@/context/AuthContext'

export default function useAdminData() {
  const { token } = useAuth()
  const [busStopData, setBusStopData] = useState(fallbackBusStops)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBusStops = useCallback(async () => {
    try {
      setLoading(true)
      const response = await AdminAPI.getBusStops()
      if (response?.data) {
        setBusStopData(response.data)
      }
    } catch (err) {
      console.error(err)
      setError('Không thể tải dữ liệu từ máy chủ.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBusStops()
  }, [fetchBusStops])

  const createRoute = useCallback(
    async (busStopId: string, payload: BusStopRoutePayload) => {
      if (!token) throw new Error('Không có quyền thực hiện hành động này.')
      await AdminAPI.createBusStopRoute(token, busStopId, payload)
      await fetchBusStops()
    },
    [token, fetchBusStops]
  )

  return {
    busStops: busStopData,
    loading,
    error,
    refresh: fetchBusStops,
    createRoute,
  }
}

