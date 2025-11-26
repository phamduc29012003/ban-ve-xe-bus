export interface BusStop {
  id: string;
  name: string;
  location: string;
  routes: BusRoute[];
  isActive: boolean;
}

export interface BusRoute {
  id: string;
  name: string;
  destination: string;
  schedule: ScheduleTime[];
}

export interface Seat {
  id: string;
  number: string;
  isBooked: boolean;
  bookedBy?: string;
  bookingDate?: string;
}

export interface ScheduleTime {
  id: string;
  time: string;
  seats: Seat[];
  totalSeats: number;
  availableSeats: number;
}

export interface Booking {
  id: string;
  busStopId: string;
  routeId: string;
  scheduleId: string;
  seatId: string;
  seatNumber: string;
  passengerName: string;
  bookingDate: string;
  travelDate: string;
  status: "confirmed" | "cancelled";
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role?: "user" | "admin";
  memberSince: string;
  createdAt: string;
}

export type RootStackParamList = {
  Home: undefined;
  BusStopList: undefined;
  BusStopDetail: { busStopId: string };
  Booking: {
    busStopId: string;
    routeId: string;
    scheduleId: string;
    seatId?: string;
  };
  Setup: undefined;
  Login: undefined;
  Register: undefined;
  Chat: undefined;
};

export type BottomTabParamList = {
  HomeTab: undefined;
  BookingsTab: undefined;
  ChatTab: undefined;
  ProfileTab: undefined;
};
