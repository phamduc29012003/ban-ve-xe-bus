import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackNavigationProp } from "@react-navigation/stack";
import { CompositeNavigationProp } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { RootStackParamList } from "../types";
import { DataService } from "../services/DataService";
import { BusStop, Booking } from "../types";

type HomeScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<RootStackParamList, "Home">,
  BottomTabNavigationProp<any>
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export default function HomeScreen({ navigation }: Props) {
  const [busStops, setBusStops] = useState<BusStop[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DataService.initializeSampleData();
      await DataService.migrateOldData(); // Ensure data is migrated
      const stops = await DataService.getBusStops();
      const bookingData = await DataService.getBookings();
      setBusStops(stops);
      setBookings(bookingData);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const activeStops = busStops.filter((stop) => stop.isActive);
  const totalBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>
            Chào mừng đến với Hệ thống Quản lý Trạm Xe buýt
          </Text>
          <Text style={styles.subtitle}>
            Quản lý lịch trình xe buýt và đặt vé
          </Text>
        </View>
      </SafeAreaView>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{activeStops.length}</Text>
            <Text style={styles.statLabel}>Trạm Xe buýt Hoạt động</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalBookings}</Text>
            <Text style={styles.statLabel}>Tổng Số Vé Đã Đặt</Text>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate("BusStopList" as any)}>
            <Text style={styles.menuButtonText}>Xem Trạm Xe buýt</Text>
            <Text style={styles.menuButtonSubtext}>
              Kiểm tra lịch trình và đặt chỗ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate("Setup" as any)}>
            <Text style={styles.menuButtonText}>Thiết lập & Cấu hình</Text>
            <Text style={styles.menuButtonSubtext}>
              Quản lý trạm xe buýt và tuyến đường
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate("Chat" as any)}>
            <Text style={styles.menuButtonText}>💬 Trợ lý Thông minh</Text>
            <Text style={styles.menuButtonSubtext}>
              Hỏi về xe buýt gần nhất, nhanh nhất
            </Text>
          </TouchableOpacity>
        </View>

        {bookings.length > 0 && (
          <View style={styles.recentBookings}>
            <Text style={styles.sectionTitle}>Vé Đặt Gần Đây</Text>
            {bookings.slice(0, 3).map((booking) => (
              <View key={booking.id} style={styles.bookingItem}>
                <Text style={styles.bookingText}>
                  {booking.passengerName} - {booking.travelDate}
                </Text>
                <Text style={styles.bookingStatus}>
                  {booking.status === "confirmed"
                    ? "✓ Đã xác nhận"
                    : "✗ Đã hủy"}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  safeArea: {
    backgroundColor: "#2196F3",
  },
  scrollContent: {
    paddingBottom: 20,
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
  header: {
    backgroundColor: "#2196F3",
    padding: 20,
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
  statsContainer: {
    flexDirection: "row",
    padding: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#2196F3",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  menuContainer: {
    padding: 20,
    gap: 15,
  },
  menuButton: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  menuButtonSubtext: {
    fontSize: 14,
    color: "#666",
  },
  recentBookings: {
    margin: 20,
    backgroundColor: "#fff",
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
  bookingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  bookingText: {
    fontSize: 14,
    color: "#333",
  },
  bookingStatus: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "bold",
  },
});
