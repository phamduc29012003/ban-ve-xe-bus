export interface BusStop {
  id: string
  name: string
  address: string
  capacity: number
  status: 'active' | 'inactive'
  occupancy: number
}

export interface Booking {
  id: string
  passenger: string
  route: string
  schedule: string
  status: 'pending' | 'completed' | 'cancelled'
  fare: number
}

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'staff' | 'rider'
  status: 'active' | 'inactive'
}

export const mockTrend: { label: string; value: number }[] = [
  { label: 'T2', value: 120 },
  { label: 'T3', value: 210 },
  { label: 'T4', value: 180 },
  { label: 'T5', value: 260 },
  { label: 'T6', value: 280 },
  { label: 'T7', value: 320 },
  { label: 'CN', value: 240 },
]

export const busStops: BusStop[] = [
  {
    id: 'BS-001',
    name: 'Ga Hà Nội',
    address: '120 Lê Duẩn, Hoàn Kiếm',
    capacity: 40,
    occupancy: 32,
    status: 'active',
  },
  {
    id: 'BS-014',
    name: 'Bến xe Mỹ Đình',
    address: '20 Phạm Hùng, Nam Từ Liêm',
    capacity: 55,
    occupancy: 49,
    status: 'active',
  },
  {
    id: 'BS-023',
    name: 'Trung tâm Cầu Giấy',
    address: '209 Cầu Giấy',
    capacity: 35,
    occupancy: 21,
    status: 'inactive',
  },
]

export const bookings: Booking[] = [
  {
    id: 'BK-3948',
    passenger: 'Nguyễn Thị Hạnh',
    route: 'BX Mỹ Đình → Nội Bài',
    schedule: '07:30, 24/11/2025',
    status: 'pending',
    fare: 180000,
  },
  {
    id: 'BK-3942',
    passenger: 'Phạm Văn Minh',
    route: 'BX Giáp Bát → Kim Liên',
    schedule: '08:30, 24/11/2025',
    status: 'completed',
    fare: 45000,
  },
  {
    id: 'BK-3940',
    passenger: 'Trần Như Ý',
    route: 'BX Gia Lâm → Royal City',
    schedule: '09:45, 24/11/2025',
    status: 'cancelled',
    fare: 62000,
  },
]

export const users: User[] = [
  { id: 'U-001', name: 'Admin chính', email: 'admin@busstop.io', role: 'admin', status: 'active' },
  { id: 'U-014', name: 'Nguyễn Văn A', email: 'staff01@busstop.io', role: 'staff', status: 'active' },
  { id: 'U-054', name: 'Lê Thị B', email: 'rider54@busstop.io', role: 'rider', status: 'inactive' },
]

export const activities = [
  {
    id: 'ACT-1',
    title: 'Hoàn thành 42 lượt đặt',
    description: 'Xe tuyến Mỹ Đình - Nội Bài',
    time: '09:24',
  },
  {
    id: 'ACT-2',
    title: '3 điểm đón đạt 90% công suất',
    description: 'Tự động kích hoạt phân luồng',
    time: '08:51',
  },
  {
    id: 'ACT-3',
    title: '6 tài xế check-in',
    description: 'Ca sáng ngày 24/11',
    time: '07:15',
  },
]

export const summaryCards = [
  {
    title: 'Tổng lượt đặt',
    value: '1.248',
    subtitle: 'Trong 30 ngày',
    trend: { label: '+18% so với tháng trước', isPositive: true },
  },
  {
    title: 'Điểm đón hoạt động',
    value: '42',
    subtitle: 'Trong tổng số 48',
    trend: { label: 'Ổn định 99.2% uptime', isPositive: true },
  },
  {
    title: 'Tài xế trực tuyến',
    value: '76',
    subtitle: '8 tài xế đang check-in',
    trend: { label: '-5% vs hôm qua', isPositive: false },
  },
  {
    title: 'Tỷ lệ hủy chuyến',
    value: '2.4%',
    subtitle: '7/294 chuyến trong 24h',
    trend: { label: '-1.1% tuần này', isPositive: true },
  },
]

