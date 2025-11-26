import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../types";
import { DataService } from "../services/DataService";
import { BusStop, BusRoute, ScheduleTime } from "../types";

type BusStopDetailScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "BusStopDetail"
>;
type BusStopDetailScreenRouteProp = RouteProp<
  RootStackParamList,
  "BusStopDetail"
>;

interface Props {
  navigation: BusStopDetailScreenNavigationProp;
  route: BusStopDetailScreenRouteProp;
}

export default function BusStopDetailScreen({ navigation, route }: Props) {
  const { busStopId } = route.params;
  const [busStop, setBusStop] = useState<BusStop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBusStop();
  }, [busStopId]);

  const loadBusStop = async () => {
    try {
      await DataService.migrateOldData(); // Ensure data is migrated
      const busStops = await DataService.getBusStops();
      const stop = busStops.find((bs) => bs.id === busStopId);
      setBusStop(stop || null);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải chi tiết trạm xe buýt");
    } finally {
      setLoading(false);
    }
  };

  const handleSchedulePress = (route: BusRoute, schedule: ScheduleTime) => {
    if (schedule.availableSeats === 0) {
      Alert.alert("Hết chỗ", "Khung giờ này đã hết chỗ ngồi");
      return;
    }
    navigation.navigate("Booking", {
      busStopId: busStopId,
      routeId: route.id,
      scheduleId: schedule.id,
    });
  };

  const renderScheduleItem = (
    { item: schedule }: { item: ScheduleTime },
    route: BusRoute
  ) => (
    <TouchableOpacity
      style={[
        styles.scheduleItem,
        schedule.availableSeats === 0 && styles.bookedItem,
      ]}
      onPress={() => handleSchedulePress(route, schedule)}
      disabled={schedule.availableSeats === 0}>
      <Text
        style={[
          styles.scheduleTime,
          schedule.availableSeats === 0 && styles.bookedText,
        ]}>
        {schedule.time}
      </Text>
      <Text
        style={[
          styles.scheduleStatus,
          schedule.availableSeats === 0
            ? styles.bookedStatus
            : styles.availableStatus,
        ]}>
        {schedule.availableSeats === 0
          ? "Hết chỗ"
          : `${schedule.availableSeats}/${schedule.totalSeats} chỗ`}
      </Text>
    </TouchableOpacity>
  );

  const renderRoute = ({ item: route }: { item: BusRoute }) => (
    <View style={styles.routeCard}>
      <View style={styles.routeHeader}>
        <Text style={styles.routeName}>{route.name}</Text>
        <Text style={styles.routeDestination}>→ {route.destination}</Text>
      </View>
      <Text style={styles.scheduleTitle}>Lịch trình:</Text>
      <FlatList
        data={route.schedule}
        renderItem={(item) => renderScheduleItem(item, route)}
        keyExtractor={(schedule) => schedule.id}
        numColumns={2}
        scrollEnabled={false}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải lịch trình...</Text>
      </View>
    );
  }

  if (!busStop) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy trạm xe buýt</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.busStopName}>{busStop.name}</Text>
        <Text style={styles.location}>📍 {busStop.location}</Text>
        <View
          style={[
            styles.statusBadge,
            busStop.isActive ? styles.activeBadge : styles.inactiveBadge,
          ]}>
          <Text style={styles.statusText}>
            {busStop.isActive ? "Hoạt động" : "Tạm dừng"}
          </Text>
        </View>
      </View>

      <View style={styles.routesContainer}>
        <Text style={styles.routesTitle}>Tuyến Đường Có Sẵn</Text>
        {busStop.routes.length === 0 ? (
          <View style={styles.emptyRoutes}>
            <Text style={styles.emptyText}>Không có tuyến đường nào</Text>
            <Text style={styles.emptySubtext}>
              Vào Thiết lập để thêm tuyến đường cho trạm xe buýt này
            </Text>
          </View>
        ) : (
          <FlatList
            data={busStop.routes}
            renderItem={renderRoute}
            keyExtractor={(route) => route.id}
            scrollEnabled={false}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
    backgroundColor: "#fff",
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  busStopName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  location: {
    fontSize: 16,
    color: "#666",
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: "#4CAF50",
  },
  inactiveBadge: {
    backgroundColor: "#FF9800",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  routesContainer: {
    padding: 15,
  },
  routesTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  routeCard: {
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
  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  routeName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  routeDestination: {
    fontSize: 14,
    color: "#666",
  },
  scheduleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  scheduleItem: {
    flex: 1,
    backgroundColor: "#E3F2FD",
    padding: 12,
    margin: 4,
    borderRadius: 8,
    alignItems: "center",
  },
  bookedItem: {
    backgroundColor: "#FFCDD2",
  },
  scheduleTime: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976D2",
    marginBottom: 4,
  },
  bookedText: {
    color: "#D32F2F",
  },
  scheduleStatus: {
    fontSize: 12,
    fontWeight: "bold",
  },
  availableStatus: {
    color: "#4CAF50",
  },
  bookedStatus: {
    color: "#D32F2F",
  },
  emptyRoutes: {
    backgroundColor: "#fff",
    padding: 40,
    borderRadius: 12,
    alignItems: "center",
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
