import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../types";
import { DataService } from "../services/DataService";
import { BusStop, BusRoute, ScheduleTime, Booking, Seat } from "../types";

type BookingScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Booking"
>;
type BookingScreenRouteProp = RouteProp<RootStackParamList, "Booking">;

interface Props {
  navigation: BookingScreenNavigationProp;
  route: BookingScreenRouteProp;
}

export default function BookingScreen({ navigation, route }: Props) {
  const { busStopId, routeId, scheduleId } = route.params;
  const [busStop, setBusStop] = useState<BusStop | null>(null);
  const [busRoute, setBusRoute] = useState<BusRoute | null>(null);
  const [schedule, setSchedule] = useState<ScheduleTime | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookingData();
    setBookingDate(new Date().toISOString().split("T")[0]);
  }, []);

  const loadBookingData = async () => {
    try {
      await DataService.migrateOldData(); // Ensure data is migrated
      const busStops = await DataService.getBusStops();
      const stop = busStops.find((bs) => bs.id === busStopId);
      if (stop) {
        setBusStop(stop);
        const routeData = stop.routes.find((r) => r.id === routeId);
        if (routeData) {
          setBusRoute(routeData);
          const scheduleData = routeData.schedule.find(
            (s) => s.id === scheduleId
          );
          if (scheduleData) {
            setSchedule(scheduleData);
          }
        }
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải dữ liệu đặt vé");
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (seat: Seat) => {
    if (seat.isBooked) {
      Alert.alert("Chỗ đã được đặt", "Chỗ ngồi này đã được đặt rồi");
      return;
    }
    setSelectedSeat(seat);
  };

  const handleBooking = async () => {
    if (!passengerName.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên của bạn");
      return;
    }

    if (!selectedSeat) {
      Alert.alert("Lỗi", "Vui lòng chọn chỗ ngồi");
      return;
    }

    if (!busStop || !busRoute || !schedule) {
      Alert.alert("Lỗi", "Dữ liệu đặt vé không hợp lệ");
      return;
    }

    try {
      // Book the seat
      await DataService.bookSeat(
        busStopId,
        routeId,
        scheduleId,
        selectedSeat.id,
        passengerName.trim(),
        bookingDate
      );

      // Create booking record
      const booking: Booking = {
        id: Date.now().toString(),
        busStopId,
        routeId,
        scheduleId,
        seatId: selectedSeat.id,
        seatNumber: selectedSeat.number,
        passengerName: passengerName.trim(),
        bookingDate: new Date().toISOString(),
        travelDate: bookingDate,
        status: "confirmed",
      };

      await DataService.addBooking(booking);

      Alert.alert(
        "Đặt vé thành công!",
        `Chỗ ngồi số ${selectedSeat.number} của bạn đã được đặt cho ${busRoute.name} lúc ${schedule.time} ngày ${bookingDate}`,
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("BusStopList"),
          },
        ]
      );
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tạo đặt vé");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải chi tiết đặt vé...</Text>
      </View>
    );
  }

  if (!busStop || !busRoute || !schedule) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy dữ liệu đặt vé</Text>
      </View>
    );
  }

  const renderSeat = (seat: Seat) => (
    <TouchableOpacity
      key={seat.id}
      style={[
        styles.seat,
        seat.isBooked && styles.seatBooked,
        selectedSeat?.id === seat.id && styles.seatSelected,
      ]}
      onPress={() => handleSeatSelect(seat)}
      disabled={seat.isBooked}>
      <Text
        style={[
          styles.seatNumber,
          seat.isBooked && styles.seatNumberBooked,
          selectedSeat?.id === seat.id && styles.seatNumberSelected,
        ]}>
        {seat.number}
      </Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.bookingDetails}>
          <Text style={styles.sectionTitle}>Chi tiết Đặt vé</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Trạm Xe buýt:</Text>
            <Text style={styles.detailValue}>{busStop.name}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tuyến đường:</Text>
            <Text style={styles.detailValue}>
              {busRoute.name} → {busRoute.destination}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Thời gian:</Text>
            <Text style={styles.detailValue}>{schedule.time}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Chỗ ngồi:</Text>
            <Text style={[styles.detailValue, styles.availableStatus]}>
              {schedule.availableSeats}/{schedule.totalSeats} chỗ còn trống
            </Text>
          </View>
        </View>

        <View style={styles.seatSelectionContainer}>
          <Text style={styles.sectionTitle}>Chọn Chỗ Ngồi</Text>
          <Text style={styles.seatInstructions}>
            Nhấn vào chỗ ngồi để chọn (màu xanh: trống, màu đỏ: đã đặt, màu
            vàng: đã chọn)
          </Text>

          <View style={styles.busLayout}>
            <View style={styles.driverSeat}>
              <Text style={styles.driverText}>Tài xế</Text>
            </View>

            <View style={styles.seatsGrid}>
              {schedule.seats && schedule.seats.length > 0 ? (
                schedule.seats.map((seat, index) => {
                  // Create 6 columns (3 on each side)
                  if (index % 6 === 0) {
                    return (
                      <View
                        key={`row_${Math.floor(index / 6)}`}
                        style={styles.seatRow}>
                        {schedule.seats.slice(index, index + 6).map(renderSeat)}
                      </View>
                    );
                  }
                  return null;
                })
              ) : (
                <Text style={styles.noSeatsText}>
                  Không có dữ liệu chỗ ngồi
                </Text>
              )}
            </View>
          </View>

          {selectedSeat && (
            <View style={styles.selectedSeatInfo}>
              <Text style={styles.selectedSeatText}>
                Đã chọn chỗ số: {selectedSeat.number}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Thông tin Hành khách</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Họ và tên *</Text>
            <TextInput
              style={styles.textInput}
              value={passengerName}
              onChangeText={setPassengerName}
              placeholder="Nhập họ và tên của bạn"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Ngày đi *</Text>
            <TextInput
              style={styles.textInput}
              value={bookingDate}
              onChangeText={setBookingDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />
          </View>
        </View>

        <View style={styles.bookingActions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleBooking}>
            <Text style={styles.confirmButtonText}>Xác nhận Đặt vé</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 100,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 18,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 18,
    color: "#666",
  },
  header: {
    backgroundColor: "#2196F3",
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#E3F2FD",
  },
  bookingDetails: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "bold",
  },
  availableStatus: {
    color: "#4CAF50",
  },
  formContainer: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: "#333",
    fontWeight: "bold",
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  bookingActions: {
    flexDirection: "row",
    padding: 15,
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#666",
  },
  confirmButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  seatSelectionContainer: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  seatInstructions: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
    textAlign: "center",
  },
  busLayout: {
    alignItems: "center",
  },
  driverSeat: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  driverText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  seatsGrid: {
    width: "100%",
  },
  seatRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  seat: {
    width: 40,
    height: 40,
    backgroundColor: "#E3F2FD",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    margin: 2,
    borderWidth: 1,
    borderColor: "#BBDEFB",
  },
  seatBooked: {
    backgroundColor: "#FFCDD2",
    borderColor: "#EF5350",
  },
  seatSelected: {
    backgroundColor: "#FFF9C4",
    borderColor: "#FBC02D",
    borderWidth: 2,
  },
  seatNumber: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1976D2",
  },
  seatNumberBooked: {
    color: "#D32F2F",
  },
  seatNumberSelected: {
    color: "#F57F17",
  },
  selectedSeatInfo: {
    backgroundColor: "#E8F5E8",
    padding: 10,
    borderRadius: 8,
    marginTop: 15,
    alignItems: "center",
  },
  selectedSeatText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
  },
  noSeatsText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    padding: 20,
  },
});
