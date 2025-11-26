export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

interface RequestOptions extends RequestInit {
  token?: string
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.')
  }

  return data
}

export interface LoginPayload {
  email: string
  password: string
}

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  role: 'admin' | 'user'
  memberSince: string
  createdAt: string
}

export interface BookingPayload {
  busStopId: string
  routeId: string
  scheduleId: string
  seatId: string
  seatNumber: string
  passengerName: string
  travelDate: string
  status?: 'confirmed' | 'cancelled'
}

export interface BookingResponse {
  _id: string
  busStopId: string
  routeId: string
  scheduleId: string
  seatId: string
  seatNumber: string
  passengerName: string
  travelDate: string
  status: 'confirmed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export interface BusStopRoutePayload {
  name: string
  destination: string
  scheduleTimes?: string[]
}

type ApiEnvelope<T> = {
  success: boolean
  message?: string
  data: T
  count?: number
}

export const AdminAPI = {
  createBusStopRoute: (token: string, busStopId: string, payload: BusStopRoutePayload) =>
    request<ApiEnvelope<any>>(`/bus-stops/${busStopId}/routes`, {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    }),
  login: (payload: LoginPayload) => request<ApiEnvelope<{ user: UserProfile; token: string }>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  me: (token: string) => request<ApiEnvelope<UserProfile>>('/auth/me', { token }),
  getBusStops: () => request<ApiEnvelope<any[]>>('/bus-stops'),
  getBookings: (token: string) => request<ApiEnvelope<BookingResponse[]>>('/bookings', { token }),
  createBooking: (token: string, payload: BookingPayload) =>
    request<ApiEnvelope<BookingResponse>>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    }),
  updateBooking: (token: string, id: string, payload: BookingPayload) =>
    request<ApiEnvelope<BookingResponse>>(`/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
      token,
    }),
  deleteBooking: (token: string, id: string) =>
    request<ApiEnvelope<BookingResponse>>(`/bookings/${id}`, {
      method: 'DELETE',
      token,
    }),
}

