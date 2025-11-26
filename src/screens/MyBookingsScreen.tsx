import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Booking } from "../types";
import { DataService } from "../services/DataService";

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const bookingData = await DataService.getBookings();
      setBookings(bookingData);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải danh sách vé đã đặt");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  };

  const handleCancelBooking = async (booking: Booking) => {
    Alert.alert(
      "Hủy vé",
      `Bạn có chắc chắn muốn hủy vé chỗ ngồi số ${booking.seatNumber}?`,
      [
        { text: "Không", style: "cancel" },
        {
          text: "Có, hủy vé",
          style: "destructive",
          onPress: async () => {
            try {
              await DataService.cancelBooking(booking.id);
              await loadBookings();
              Alert.alert("Thành công", "Vé đã được hủy");
            } catch (error) {
              Alert.alert("Lỗi", "Không thể hủy vé");
            }
          },
        },
      ]
    );
  };

  const renderBooking = ({ item }: { item: Booking }) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <Text style={styles.bookingTitle}>Chỗ ngồi số {item.seatNumber}</Text>
        <View
          style={[
            styles.statusBadge,
            item.status === "confirmed"
              ? styles.confirmedBadge
              : styles.cancelledBadge,
          ]}>
          <Text style={styles.statusText}>
            {item.status === "confirmed" ? "Đã xác nhận" : "Đã hủy"}
          </Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Hành khách:</Text>{" "}
          {item.passengerName}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Ngày đi:</Text> {item.travelDate}
        </Text>
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Ngày đặt:</Text>{" "}
          {new Date(item.bookingDate).toLocaleDateString("vi-VN")}
        </Text>
      </View>

      {item.status === "confirmed" && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => handleCancelBooking(item)}>
          <Text style={styles.cancelButtonText}>Hủy vé</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải vé đã đặt...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Vé Đã Đặt</Text>
          <Text style={styles.headerSubtitle}>{bookings.length} vé đã đặt</Text>
        </View>
      </SafeAreaView>

      <FlatList
        data={bookings}
        renderItem={renderBooking}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContainer, { paddingBottom: 20 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có vé nào được đặt</Text>
            <Text style={styles.emptySubtext}>
              Hãy đặt vé để xem danh sách ở đây
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  safeArea: {
    backgroundColor: "white",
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
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  listContainer: {
    padding: 15,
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
  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  confirmedBadge: {
    backgroundColor: "#4CAF50",
  },
  cancelledBadge: {
    backgroundColor: "#FF9800",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  bookingDetails: {
    marginBottom: 15,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  detailLabel: {
    fontWeight: "bold",
    color: "#333",
  },
  cancelButton: {
    backgroundColor: "#FFCDD2",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#D32F2F",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
