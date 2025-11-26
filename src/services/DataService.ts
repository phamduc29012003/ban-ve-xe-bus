import { BusStop, Booking } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApiBaseUrl } from "../config/api";

const API_BASE_URL = getApiBaseUrl();
const AUTH_KEY = "auth_token";

export class DataService {
  // Helper to get auth token
  private static async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(AUTH_KEY);
    } catch (error) {
      console.error("Get token error:", error);
      return null;
    }
  }

  // Helper to make API calls
  private static async apiCall(endpoint: string, options: RequestInit = {}) {
    try {
      const token = await this.getToken();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("API call error:", error);
      throw error;
    }
  }

  // Bus Stop Management
  static async getBusStops(): Promise<BusStop[]> {
    try {
      const response = await this.apiCall("/bus-stops", {
        method: "GET",
      });

      if (response.success && response.data) {
        // Convert MongoDB _id to id for compatibility
        return response.data.map((stop: any) => ({
          ...stop,
          id: stop._id?.toString() || stop.id,
        }));
      }
      return [];
    } catch (error) {
      console.error("Get bus stops error:", error);
      return [];
    }
  }

  static async getBusStopById(id: string): Promise<BusStop | null> {
    try {
      const response = await this.apiCall(`/bus-stops/${id}`, {
        method: "GET",
      });

      if (response.success && response.data) {
        const stop = response.data;
        return {
          ...stop,
          id: stop._id?.toString() || stop.id,
        };
      }
      return null;
    } catch (error) {
      console.error("Get bus stop error:", error);
      return null;
    }
  }

  static async saveBusStops(busStops: BusStop[]): Promise<void> {
    // This is now handled by the backend
    console.log("Saving bus stops is now handled by the API");
  }

  static async addBusStop(busStop: BusStop): Promise<void> {
    try {
      await this.apiCall("/bus-stops", {
        method: "POST",
        body: JSON.stringify({
          name: busStop.name,
          location: busStop.location,
          routes: busStop.routes,
          isActive: busStop.isActive,
        }),
      });
    } catch (error) {
      console.error("Add bus stop error:", error);
      throw error;
    }
  }

  static async updateBusStop(
    busStopId: string,
    updates: Partial<BusStop>
  ): Promise<void> {
    try {
      await this.apiCall(`/bus-stops/${busStopId}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
    } catch (error) {
      console.error("Update bus stop error:", error);
      throw error;
    }
  }

  static async deleteBusStop(busStopId: string): Promise<void> {
    try {
      await this.apiCall(`/bus-stops/${busStopId}`, {
        method: "DELETE",
      });
    } catch (error) {
      console.error("Delete bus stop error:", error);
      throw error;
    }
  }

  // Booking Management
  static async getBookings(): Promise<Booking[]> {
    try {
      const response = await this.apiCall("/bookings/my", {
        method: "GET",
      });

      if (response.success && response.data) {
        // Convert MongoDB format to app format
        return response.data.map((booking: any) => ({
          ...booking,
          id: booking._id?.toString() || booking.id,
        }));
      }
      return [];
    } catch (error) {
      console.error("Get bookings error:", error);
      return [];
    }
  }

  static async saveBookings(bookings: Booking[]): Promise<void> {
    // This is now handled by the backend
    console.log("Saving bookings is now handled by the API");
  }

  static async addBooking(booking: Booking): Promise<void> {
    try {
      await this.apiCall("/bookings", {
        method: "POST",
        body: JSON.stringify({
          busStopId: booking.busStopId,
          routeId: booking.routeId,
          scheduleId: booking.scheduleId,
          seatId: booking.seatId,
          seatNumber: booking.seatNumber,
          passengerName: booking.passengerName,
          travelDate: booking.travelDate,
        }),
      });
    } catch (error) {
      console.error("Add booking error:", error);
      throw error;
    }
  }

  static async cancelBooking(bookingId: string): Promise<void> {
    try {
      // First get the booking to get seat info
      const bookings = await this.getBookings();
      const booking = bookings.find((b) => b.id === bookingId);

      if (booking) {
        // Cancel the booking in API
        await this.apiCall(`/bookings/${bookingId}/cancel`, {
          method: "PUT",
        });

        // Also free the seat
        await this.freeSeat(
          booking.busStopId,
          booking.routeId,
          booking.scheduleId,
          booking.seatId
        );
      }
    } catch (error) {
      console.error("Cancel booking error:", error);
      throw error;
    }
  }

  // Seat Management
  static async bookSeat(
    busStopId: string,
    routeId: string,
    scheduleId: string,
    seatId: string,
    passengerName: string,
    bookingDate: string
  ): Promise<void> {
    try {
      await this.apiCall("/bus-stops/book-seat", {
        method: "POST",
        body: JSON.stringify({
          busStopId,
          routeId,
          scheduleId,
          seatId,
        }),
      });
    } catch (error) {
      console.error("Book seat error:", error);
      throw error;
    }
  }

  static async freeSeat(
    busStopId: string,
    routeId: string,
    scheduleId: string,
    seatId: string
  ): Promise<void> {
    try {
      await this.apiCall("/bus-stops/cancel-seat", {
        method: "POST",
        body: JSON.stringify({
          busStopId,
          routeId,
          scheduleId,
          seatId,
        }),
      });
    } catch (error) {
      console.error("Free seat error:", error);
      throw error;
    }
  }

  // Migrate old data to new format (no longer needed with API)
  static async migrateOldData(): Promise<void> {
    // Migration is no longer needed with API
    return;
  }

  // Initialize with sample data (no longer needed with API)
  static async initializeSampleData(): Promise<void> {
    // Initialization is no longer needed with API
    return;
  }
}
