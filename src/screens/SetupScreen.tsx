import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import { DataService } from "../services/DataService";
import { BusStop, BusRoute, ScheduleTime, Seat, Booking } from "../types";
import { useAuth } from "../context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApiBaseUrl } from "../config/api";

type SetupScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Setup"
>;

interface Props {
  navigation: SetupScreenNavigationProp;
}

// Helper to create seats
const createSeats = (totalSeats: number = 30): Seat[] => {
  const seats: Seat[] = [];
  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      id: `seat_${i}`,
      number: i.toString().padStart(2, "0"),
      isBooked: false,
    });
  }
  return seats;
};

// Helper to create schedule
const createSchedule = (time: string, id: string): ScheduleTime => {
  const seats = createSeats();
  return {
    id,
    time,
    seats,
    totalSeats: 30,
    availableSeats: 30,
  };
};

export default function SetupScreen({ navigation }: Props) {
  const { isAdmin, user } = useAuth();
  const [activeTab, setActiveTab] = useState<"busStops" | "bookings">(
    "busStops"
  );
  const [busStops, setBusStops] = useState<BusStop[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Check if user is admin
  useEffect(() => {
    if (!isAdmin) {
      Alert.alert(
        "Không có quyền truy cập",
        "Chỉ Admin mới có thể quản lý trạm xe buýt",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }
  }, [isAdmin, navigation]);

  // Bus stop modal
  const [busStopModalVisible, setBusStopModalVisible] = useState(false);
  const [editingStop, setEditingStop] = useState<BusStop | null>(null);
  const [stopName, setStopName] = useState("");
  const [stopLocation, setStopLocation] = useState("");

  // Route modal
  const [routeModalVisible, setRouteModalVisible] = useState(false);
  const [selectedStop, setSelectedStop] = useState<BusStop | null>(null);
  const [routeName, setRouteName] = useState("");
  const [destination, setDestination] = useState("");
  const [scheduleTimes, setScheduleTimes] = useState<string[]>([]);
  const [newTime, setNewTime] = useState("");

  useEffect(() => {
    if (activeTab === "busStops") {
      loadBusStops();
    } else {
      loadBookings();
    }
  }, [navigation, activeTab]);

  const loadBookings = async () => {
    try {
      const token = await AsyncStorage.getItem("auth_token");
      const response = await fetch(`${getApiBaseUrl()}/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (data.success && data.data) {
        const enrichedBookings = await enrichBookingsWithDetails(data.data);
        setBookings(enrichedBookings);
      }
    } catch (error) {
      console.error("Load bookings error:", error);
    }
  };

  const enrichBookingsWithDetails = async (bookingsData: any[]) => {
    const busStopsData = await DataService.getBusStops();
    return bookingsData.map((booking) => {
      const busStop = busStopsData.find((bs) => bs.id === booking.busStopId);
      const route = busStop?.routes.find((r) => r.id === booking.routeId);
      return {
        ...booking,
        id: booking._id?.toString() || booking.id,
        busStopName: busStop?.name || "N/A",
        routeName: route?.name || route?.destination || "N/A",
      };
    });
  };

  const loadBusStops = async () => {
    try {
      const stops = await DataService.getBusStops();
      setBusStops(stops);
    } catch (error) {
      console.error("Load bus stops error:", error);
      Alert.alert("Lỗi", "Không thể tải danh sách trạm xe buýt");
    } finally {
      setLoading(false);
    }
  };

  const handleAddStop = () => {
    setEditingStop(null);
    setStopName("");
    setStopLocation("");
    setBusStopModalVisible(true);
  };

  const handleEditStop = (stop: BusStop) => {
    setEditingStop(stop);
    setStopName(stop.name);
    setStopLocation(stop.location);
    setBusStopModalVisible(true);
  };

  const handleSaveStop = async () => {
    if (!stopName.trim() || !stopLocation.trim()) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      if (editingStop) {
        await DataService.updateBusStop(editingStop.id, {
          name: stopName.trim(),
          location: stopLocation.trim(),
        });
      } else {
        const newStop: BusStop = {
          id: Date.now().toString(),
          name: stopName.trim(),
          location: stopLocation.trim(),
          isActive: true,
          routes: [],
        };
        await DataService.addBusStop(newStop);
      }

      await loadBusStops();
      setBusStopModalVisible(false);
      resetStopForm();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu trạm xe buýt");
    }
  };

  const resetStopForm = () => {
    setEditingStop(null);
    setStopName("");
    setStopLocation("");
  };

  const handleDeleteStop = async (stop: BusStop) => {
    Alert.alert(
      "Xóa Trạm Xe buýt",
      `Bạn có chắc chắn muốn xóa "${stop.name}"?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              await DataService.deleteBusStop(stop.id);
              await loadBusStops();
            } catch (error) {
              Alert.alert("Lỗi", "Không thể xóa trạm xe buýt");
            }
          },
        },
      ]
    );
  };

  const handleToggleActive = async (stop: BusStop) => {
    try {
      await DataService.updateBusStop(stop.id, { isActive: !stop.isActive });
      await loadBusStops();
    } catch (error) {
      Alert.alert("Lỗi", "Không thể cập nhật trạng thái");
    }
  };

  const handleAddRoute = (stop: BusStop) => {
    setSelectedStop(stop);
    setRouteName("");
    setDestination("");
    setScheduleTimes([]);
    setNewTime("");
    setRouteModalVisible(true);
  };

  const handleAddTime = () => {
    if (!newTime.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập giờ");
      return;
    }
    setScheduleTimes([...scheduleTimes, newTime.trim()]);
    setNewTime("");
  };

  const handleRemoveTime = (index: number) => {
    setScheduleTimes(scheduleTimes.filter((_, i) => i !== index));
  };

  const handleSaveRoute = async () => {
    if (
      !routeName.trim() ||
      !destination.trim() ||
      scheduleTimes.length === 0
    ) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin tuyến đường");
      return;
    }

    if (!selectedStop) return;

    try {
      const newRoute: BusRoute = {
        id: `route_${Date.now()}`,
        name: routeName.trim(),
        destination: destination.trim(),
        schedule: scheduleTimes.map((time, index) =>
          createSchedule(time, `schedule_${Date.now()}_${index}`)
        ),
      };

      const updatedStop = { ...selectedStop };
      updatedStop.routes.push(newRoute);

      await DataService.updateBusStop(selectedStop.id, {
        routes: updatedStop.routes,
      });

      await loadBusStops();
      setRouteModalVisible(false);
      resetRouteForm();
      Alert.alert("Thành công", "Đã thêm tuyến đường");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể thêm tuyến đường");
    }
  };

  const resetRouteForm = () => {
    setSelectedStop(null);
    setRouteName("");
    setDestination("");
    setScheduleTimes([]);
    setNewTime("");
  };

  const renderBooking = ({ item }: { item: any }) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingCardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.bookingId}>ID: {item.id.substring(0, 8)}...</Text>
          <Text style={styles.passengerName}>{item.passengerName}</Text>
        </View>
        <View
          style={[
            styles.bookingStatusBadge,
            item.status === "confirmed"
              ? styles.confirmedBadge
              : styles.cancelledBadge,
          ]}>
          <Text style={styles.bookingStatusText}>
            {item.status === "confirmed" ? "Đã xác nhận" : "Đã hủy"}
          </Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Trạm:</Text>
          <Text style={styles.detailValue}>{item.busStopName}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Tuyến:</Text>
          <Text style={styles.detailValue}>{item.routeName}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Chỗ ngồi:</Text>
          <Text style={styles.detailValue}>Số {item.seatNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Ngày đi:</Text>
          <Text style={styles.detailValue}>{item.travelDate}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Ngày đặt:</Text>
          <Text style={styles.detailValue}>
            {new Date(item.bookingDate).toLocaleDateString("vi-VN")}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderBusStop = ({ item }: { item: BusStop }) => (
    <View style={[styles.card, !item.isActive && styles.inactiveCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.stopInfo}>
          <Text
            style={[styles.stopName, !item.isActive && styles.inactiveText]}>
            {item.name}
          </Text>
          <Text
            style={[
              styles.stopLocation,
              !item.isActive && styles.inactiveText,
            ]}>
            📍 {item.location}
          </Text>
          <Text
            style={[styles.routesInfo, !item.isActive && styles.inactiveText]}>
            {item.routes.length} tuyến đường
          </Text>
        </View>
        <View style={styles.statusBadge}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              item.isActive ? styles.activeButton : styles.inactiveButton,
            ]}
            onPress={() => handleToggleActive(item)}>
            <Text style={styles.statusButtonText}>
              {item.isActive ? "Hoạt động" : "Tạm dừng"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.addRouteButton]}
          onPress={() => handleAddRoute(item)}>
          <Text style={styles.actionButtonText}>+ Tuyến</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditStop(item)}>
          <Text style={styles.actionButtonText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteStop(item)}>
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
            Xóa
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  // Show access denied if not admin
  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Không có quyền truy cập</Text>
          <Text style={styles.headerSubtitle}>Admin Panel</Text>
        </View>
        <View style={styles.accessDeniedContainer}>
          <Text style={styles.accessDeniedText}>
            ⛔ Chỉ Admin mới có thể quản lý trạm xe buýt
          </Text>
          <TouchableOpacity
            style={styles.goBackButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.goBackButtonText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Text style={styles.headerSubtitle}>{user?.name}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "busStops" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("busStops")}>
          <Text
            style={[
              styles.tabText,
              activeTab === "busStops" && styles.activeTabText,
            ]}>
            Trạm Xe Buýt
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "bookings" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("bookings")}>
          <Text
            style={[
              styles.tabText,
              activeTab === "bookings" && styles.activeTabText,
            ]}>
            Tất cả Đặt Vé
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "bookings" ? (
        <FlatList
          data={bookings}
          renderItem={renderBooking}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Chưa có đặt vé nào</Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 20 }} />}
        />
      ) : (
        <>
          <TouchableOpacity style={styles.addButton} onPress={handleAddStop}>
            <Text style={styles.addButtonText}>+ Thêm Trạm Mới</Text>
          </TouchableOpacity>

          <FlatList
            data={busStops}
            renderItem={renderBusStop}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Chưa có trạm xe buýt</Text>
              </View>
            }
            ListFooterComponent={<View style={{ height: 20 }} />}
          />

          {/* Bus Stop Modal */}
          <Modal
            visible={busStopModalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setBusStopModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>
                    {editingStop ? "Sửa Trạm" : "Thêm Trạm Mới"}
                  </Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Tên trạm xe buýt"
                    value={stopName}
                    onChangeText={setStopName}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Địa chỉ"
                    value={stopLocation}
                    onChangeText={setStopLocation}
                  />

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setBusStopModalVisible(false)}>
                      <Text style={styles.cancelButtonText}>Hủy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={handleSaveStop}>
                      <Text style={styles.saveButtonText}>Lưu</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </KeyboardAvoidingView>
            </View>
          </Modal>

          {/* Route Modal */}
          <Modal
            visible={routeModalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setRouteModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.modalContainer}>
                <ScrollView
                  contentContainerStyle={styles.modalContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled">
                  <Text style={styles.modalTitle}>Thêm Tuyến Đường</Text>

                  <TextInput
                    style={styles.input}
                    placeholder="Tên tuyến (VD: Tuyến 01)"
                    value={routeName}
                    onChangeText={setRouteName}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Điểm đến (VD: Hà Nội - Sài Gòn)"
                    value={destination}
                    onChangeText={setDestination}
                  />

                  <Text style={styles.sectionTitle}>Lịch trình</Text>

                  <View style={styles.timeInputRow}>
                    <TextInput
                      style={[styles.input, styles.timeInput]}
                      placeholder="Giờ (VD: 06:00)"
                      value={newTime}
                      onChangeText={setNewTime}
                      keyboardType="default"
                    />
                    <TouchableOpacity
                      style={styles.addTimeButton}
                      onPress={handleAddTime}>
                      <Text style={styles.addTimeButtonText}>Thêm</Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    style={styles.scheduleListContainer}
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}>
                    {scheduleTimes.map((item, index) => (
                      <View key={index} style={styles.timeItem}>
                        <Text style={styles.timeText}>{item}</Text>
                        <TouchableOpacity
                          style={styles.removeTimeButton}
                          onPress={() => handleRemoveTime(index)}>
                          <Text style={styles.removeTimeText}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setRouteModalVisible(false)}>
                      <Text style={styles.cancelButtonText}>Hủy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={handleSaveRoute}>
                      <Text style={styles.saveButtonText}>Lưu</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </Modal>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { fontSize: 18, color: "#666" },
  header: { backgroundColor: "#2196F3", padding: 20, paddingTop: 20 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: { fontSize: 14, color: "#E3F2FD" },
  addButton: {
    backgroundColor: "#4CAF50",
    margin: 15,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  listContainer: { padding: 15, paddingBottom: 100 },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inactiveCard: { opacity: 0.6 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  stopInfo: { flex: 1 },
  stopName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  inactiveText: { color: "#999" },
  stopLocation: { fontSize: 14, color: "#666", marginBottom: 4 },
  routesInfo: { fontSize: 12, color: "#999" },
  statusBadge: { marginLeft: 10 },
  statusButton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  activeButton: { backgroundColor: "#4CAF50" },
  inactiveButton: { backgroundColor: "#FF9800" },
  statusButtonText: { fontSize: 12, fontWeight: "bold", color: "#fff" },
  cardActions: { flexDirection: "row", gap: 10 },
  actionButton: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  addRouteButton: { backgroundColor: "#2196F3" },
  deleteButton: { backgroundColor: "#FFCDD2" },
  actionButtonText: { fontSize: 14, fontWeight: "bold", color: "#333" },
  deleteButtonText: { color: "#D32F2F" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: { fontSize: 18, color: "#666" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: { width: "100%", maxWidth: 500, maxHeight: "90%" },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    paddingBottom: 30,
  },
  scheduleListContainer: {
    maxHeight: 150,
    marginVertical: 10,
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  modalActions: { flexDirection: "row", gap: 15, marginTop: 20 },
  cancelButton: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButtonText: { fontSize: 16, fontWeight: "bold", color: "#666" },
  saveButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  timeInputRow: { flexDirection: "row", gap: 10, marginBottom: 15 },
  timeInput: { flex: 1 },
  addTimeButton: {
    backgroundColor: "#2196F3",
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
  },
  addTimeButtonText: { color: "#fff", fontWeight: "bold" },
  timeItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  timeText: { fontSize: 16 },
  removeTimeButton: { padding: 5 },
  removeTimeText: { fontSize: 18, color: "#D32F2F" },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 18,
    color: "#D32F2F",
    textAlign: "center",
    marginBottom: 30,
    fontWeight: "bold",
  },
  goBackButton: {
    backgroundColor: "#2196F3",
    padding: 15,
    borderRadius: 8,
    minWidth: 150,
    alignItems: "center",
  },
  goBackButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    paddingHorizontal: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTabButton: {
    borderBottomColor: "#2196F3",
  },
  tabText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  activeTabText: {
    color: "#2196F3",
    fontWeight: "bold",
  },
  bookingCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  headerLeft: {
    flex: 1,
  },
  bookingId: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  passengerName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  bookingStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  bookingStatusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  bookingDetails: {
    gap: 8,
    marginTop: 15,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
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
  confirmedBadge: {
    backgroundColor: "#4CAF50",
  },
  cancelledBadge: {
    backgroundColor: "#FF9800",
  },
});
