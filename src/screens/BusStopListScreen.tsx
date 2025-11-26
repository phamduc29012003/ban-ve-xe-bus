import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import { DataService } from "../services/DataService";
import { BusStop } from "../types";

type BusStopListScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "BusStopList"
>;

interface Props {
  navigation: BusStopListScreenNavigationProp;
}

export default function BusStopListScreen({ navigation }: Props) {
  const [busStops, setBusStops] = useState<BusStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadBusStops();
  }, []);

  const loadBusStops = async () => {
    try {
      const stops = await DataService.getBusStops();
      setBusStops(stops);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải danh sách trạm xe buýt");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBusStops();
    setRefreshing(false);
  };

  const handleBusStopPress = (busStop: BusStop) => {
    navigation.navigate("BusStopDetail", { busStopId: busStop.id });
  };

  // Filter bus stops based on destination search
  const filteredBusStops = useMemo(() => {
    if (!searchQuery.trim()) {
      return busStops;
    }

    const query = searchQuery.toLowerCase().trim();
    return busStops.filter((stop) => {
      // Check if any route's destination contains the search query
      return stop.routes.some((route) =>
        route.destination.toLowerCase().includes(query)
      );
    });
  }, [busStops, searchQuery]);

  const renderBusStop = ({ item }: { item: BusStop }) => {
    // Find matching routes if searching
    const matchingRoutes = searchQuery
      ? item.routes.filter((route) =>
          route.destination.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : [];

    return (
      <TouchableOpacity
        style={[styles.busStopCard, !item.isActive && styles.inactiveCard]}
        onPress={() => handleBusStopPress(item)}
        disabled={!item.isActive}>
        <View style={styles.cardHeader}>
          <Text
            style={[
              styles.busStopName,
              !item.isActive && styles.inactiveText,
            ]}>
            {item.name}
          </Text>
          <View
            style={[
              styles.statusBadge,
              item.isActive ? styles.activeBadge : styles.inactiveBadge,
            ]}>
            <Text style={styles.statusText}>
              {item.isActive ? "Hoạt động" : "Tạm dừng"}
            </Text>
          </View>
        </View>
        <Text style={[styles.location, !item.isActive && styles.inactiveText]}>
          📍 {item.location}
        </Text>
        {searchQuery && matchingRoutes.length > 0 ? (
          <View style={styles.matchingRoutesContainer}>
            <Text style={styles.matchingRoutesLabel}>
              Tìm thấy {matchingRoutes.length} tuyến phù hợp:
            </Text>
            {matchingRoutes.slice(0, 3).map((route, index) => (
              <Text
                key={route.id}
                style={[
                  styles.matchingRoute,
                  !item.isActive && styles.inactiveText,
                ]}>
                • {route.destination}
              </Text>
            ))}
            {matchingRoutes.length > 3 && (
              <Text style={styles.moreRoutesText}>
                +{matchingRoutes.length - 3} tuyến khác
              </Text>
            )}
          </View>
        ) : (
          <Text
            style={[styles.routesCount, !item.isActive && styles.inactiveText]}>
            {item.routes.length} tuyến đường có sẵn
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Đang tải trạm xe buýt...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {searchQuery ? filteredBusStops.length : busStops.length} Trạm Xe buýt
          {searchQuery ? " (Đã lọc)" : " Có sẵn"}
        </Text>
        <Text style={styles.subHeaderText}>
          Nhấn vào trạm xe buýt để xem lịch trình và đặt chỗ
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm theo địa điểm đến..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery("")}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredBusStops}
        renderItem={renderBusStop}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery
                ? "Không tìm thấy trạm xe buýt nào"
                : "Không có trạm xe buýt nào"}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery
                ? "Thử tìm kiếm với từ khóa khác"
                : "Vào Thiết lập để thêm trạm xe buýt và tuyến đường"}
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 20 }} />}
      />
    </View>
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
  header: {
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  searchContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    height: 44,
    backgroundColor: "#f5f5f5",
    borderRadius: 22,
    paddingHorizontal: 20,
    fontSize: 16,
    color: "#333",
  },
  clearButton: {
    marginLeft: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  clearButtonText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "bold",
  },
  headerText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  subHeaderText: {
    fontSize: 14,
    color: "#666",
  },
  listContainer: {
    padding: 15,
    paddingBottom: 100,
  },
  busStopCard: {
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
  inactiveCard: {
    opacity: 0.6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  busStopName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  inactiveText: {
    color: "#999",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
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
  location: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  routesCount: {
    fontSize: 12,
    color: "#999",
  },
  matchingRoutesContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  matchingRoutesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4CAF50",
    marginBottom: 4,
  },
  matchingRoute: {
    fontSize: 12,
    color: "#666",
    marginLeft: 8,
    marginTop: 2,
  },
  moreRoutesText: {
    fontSize: 11,
    color: "#999",
    marginLeft: 8,
    marginTop: 4,
    fontStyle: "italic",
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
