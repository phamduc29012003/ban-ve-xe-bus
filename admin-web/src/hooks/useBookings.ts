import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminAPI, BookingPayload, BookingResponse } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

export interface Trip extends BookingResponse {
  id: string
}

export function useBookings() {
  const { token } = useAuth()
  const [bookings, setBookings] = useState<Trip[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBookings = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const response = await AdminAPI.getBookings(token)
      const normalized =
        response.data
          ?.map((booking) => ({
            ...booking,
            id: booking._id || (booking as any).id,
          }))
          ?.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          ) || []
      setBookings(normalized)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Không thể tải danh sách chuyến đi')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const createBooking = useCallback(
    async (payload: BookingPayload) => {
      if (!token) return
      await AdminAPI.createBooking(token, payload)
      await fetchBookings()
    },
    [token, fetchBookings]
  )

  const updateBooking = useCallback(
    async (id: string, payload: BookingPayload) => {
      if (!token) return
      await AdminAPI.updateBooking(token, id, payload)
      await fetchBookings()
    },
    [token, fetchBookings]
  )

  const deleteBooking = useCallback(
    async (id: string) => {
      if (!token) return
      await AdminAPI.deleteBooking(token, id)
      await fetchBookings()
    },
    [token, fetchBookings]
  )

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings])

  return {
    bookings,
    recentBookings,
    loading,
    error,
    refresh: fetchBookings,
    createBooking,
    updateBooking,
    deleteBooking,
  }
}

