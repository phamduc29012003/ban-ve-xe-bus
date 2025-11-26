/**
 * Migration Script: Update Bus Stops with Real Route Data
 * 
 * This script:
 * 1. Deletes all existing bus stops
 * 2. Creates bus stops for ALL stops in routes
 * 3. Each consecutive pair of stops becomes a route
 * 4. Each route is added to both from and to bus stops
 * 
 * Usage: npx ts-node migrate-bus-stops.ts
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { BusStop } from "./src/models/BusStop";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/bus-stop-scheduler";

interface RouteData {
  tuyen: string;
  ten_tuyen: string;
  lo_trinh_chieu_di: string;
  thoi_gian_hoat_dong: string;
  nguon: string;
}

const routeData: RouteData[] = [
  {
    tuyen: "01",
    ten_tuyen: "Bến xe Gia Lâm – Bến xe Yên Nghĩa",
    lo_trinh_chieu_di:
      "Bến xe Gia Lâm – Nguyễn Văn Cừ – Trần Nhật Duật – Phố Hàng Đậu – Phan Đình Phùng – Hoàng Diệu – Nguyễn Thái Học – Kim Mã – La Thành – Tôn Đức Thắng – Nguyễn Lương Bằng – Tây Sơn – Nguyễn Trãi – Quang Trung (Hà Đông) – Quốc lộ 6 – Bến xe Yên Nghĩa",
    thoi_gian_hoat_dong: "05:00 – 21:00",
    nguon: "https://xe-buyt.com/bx-gia-lam-bx-yen-nghia.html",
  },
  {
    tuyen: "33",
    ten_tuyen: "Bến xe Yên Nghĩa – Xuân Đỉnh",
    lo_trinh_chieu_di:
      "Bến xe Yên Nghĩa – Quốc lộ 6 – Quang Trung (Hà Đông) – Trần Phú – Nguyễn Trãi – Khuất Duy Tiến – Phạm Hùng – Phạm Văn Đồng – Hoàng Quốc Việt – Xuân La – Xuân Đỉnh",
    thoi_gian_hoat_dong: "05:04 – 21:04",
    nguon:
      "https://hvnh.edu.vn/hvnh/vi/svtl/danh-sach-lo-trinh-cac-tuyen-xe-buyt-ha-noi-moi-nhat-chi-tiet-nhat-869.html",
  },
  {
    tuyen: "62",
    ten_tuyen: "Bến xe Yên Nghĩa – Bến xe Thường Tín",
    lo_trinh_chieu_di:
      "Bến xe Yên Nghĩa – Quốc lộ 6 – Ba La – Quang Trung (Hà Đông) – Tô Hiệu (Hà Đông) – Văn Phú – Phúc La – Nguyễn Xiển – Ngọc Hồi – Quốc lộ 1A – Bến xe Thường Tín",
    thoi_gian_hoat_dong: "05:00 – 21:00",
    nguon:
      "https://hvnh.edu.vn/hvnh/vi/svtl/danh-sach-lo-trinh-cac-tuyen-xe-buyt-ha-noi-moi-nhat-chi-tiet-nhat-869.html",
  },
  {
    tuyen: "72",
    ten_tuyen: "Bến xe Yên Nghĩa – Xuân Mai",
    lo_trinh_chieu_di:
      "Bến xe Yên Nghĩa – Quốc lộ 6 – Cầu Mai Lĩnh – Biên Giang – Chúc Sơn – Phú Nghĩa – Xuân Mai",
    thoi_gian_hoat_dong: "05:00 – 21:00",
    nguon:
      "https://hvnh.edu.vn/hvnh/vi/svtl/danh-sach-lo-trinh-cac-tuyen-xe-buyt-ha-noi-moi-nhat-chi-tiet-nhat-869.html",
  },
];

// Helper function to generate unique ID
const generateId = (prefix: string) =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// Helper function to create seats
const createSeats = (totalSeats: number = 30) => {
  const seats = [];
  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      id: generateId("seat"),
      number: i.toString().padStart(2, "0"),
      isBooked: false,
    });
  }
  return seats;
};

// Helper function to create schedule times (every 15 minutes)
const generateScheduleTimes = (timeRange: string): string[] => {
  const [startTime, endTime] = timeRange.split("–").map((t) => t.trim());
  const [startHour, startMin] = startTime.split(":").map(Number);
  const [endHour, endMin] = endTime.split(":").map(Number);

  const start = new Date();
  start.setHours(startHour, startMin, 0, 0);

  const end = new Date();
  end.setHours(endHour, endMin, 0, 0);

  const schedules: string[] = [];
  const current = new Date(start);

  while (current <= end) {
    const hours = current.getHours().toString().padStart(2, "0");
    const minutes = current.getMinutes().toString().padStart(2, "0");
    schedules.push(`${hours}:${minutes}`);
    current.setMinutes(current.getMinutes() + 15);
  }

  return schedules;
};

// Helper function to create schedule block
const createScheduleBlock = (time: string, totalSeats: number = 30) => ({
  id: generateId("schedule"),
  time,
  seats: createSeats(totalSeats),
  totalSeats,
  availableSeats: totalSeats,
});

async function migrate() {
  try {
    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Step 1: Delete all existing bus stops
    const deleteResult = await BusStop.deleteMany({});
    console.log(`🧹 Deleted ${deleteResult.deletedCount} existing bus stops`);

    // Step 2: Collect all unique stops from all routes
    const allStopsSet = new Set<string>();
    const allRoutes: Array<{
      fromStop: string;
      toStop: string;
      routeGroup: string;
      routeName: string;
      scheduleTimes: string[];
    }> = [];

    for (const route of routeData) {
      // Parse stops from route path
      const stops = route.lo_trinh_chieu_di
        .split("–")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      // Add all stops to set
      stops.forEach((stop) => allStopsSet.add(stop));

      // Generate schedule times (every 15 minutes)
      const scheduleTimes = generateScheduleTimes(route.thoi_gian_hoat_dong);

      // Create routes from consecutive pairs
      for (let i = 0; i < stops.length - 1; i++) {
        allRoutes.push({
          fromStop: stops[i],
          toStop: stops[i + 1],
          routeGroup: route.tuyen,
          routeName: route.ten_tuyen,
          scheduleTimes,
        });
      }
    }

    // Step 3: Create bus stops for all unique stops
    const busStopMap = new Map<string, any[]>();

    // Initialize all bus stops with empty routes
    allStopsSet.forEach((stopName) => {
      busStopMap.set(stopName, []);
    });

    // Add routes to bus stops
    for (const routeInfo of allRoutes) {
      // Add route to fromStop bus stop
      if (busStopMap.has(routeInfo.fromStop)) {
        const fromRoutes = busStopMap.get(routeInfo.fromStop)!;
        fromRoutes.push({
          id: generateId("route"),
          name: `Tuyến ${routeInfo.routeGroup}`,
          destination: `${routeInfo.fromStop} → ${routeInfo.toStop}`,
          schedule: routeInfo.scheduleTimes.map((time) =>
            createScheduleBlock(time)
          ),
        });
      }

      // Add route to toStop bus stop
      if (busStopMap.has(routeInfo.toStop)) {
        const toRoutes = busStopMap.get(routeInfo.toStop)!;
        toRoutes.push({
          id: generateId("route"),
          name: `Tuyến ${routeInfo.routeGroup}`,
          destination: `${routeInfo.fromStop} → ${routeInfo.toStop}`,
          schedule: routeInfo.scheduleTimes.map((time) =>
            createScheduleBlock(time)
          ),
        });
      }
    }

    // Step 4: Convert map to array for database insertion
    const busStopsToCreate = Array.from(busStopMap.entries()).map(
      ([stopName, routes]) => ({
        name: stopName,
        location: stopName,
        routes,
        isActive: true,
      })
    );

    // Step 5: Create bus stops in database
    const createdBusStops = await BusStop.insertMany(busStopsToCreate);

    console.log(`✅ Created ${createdBusStops.length} bus stops`);
    console.log(`✅ Total routes created: ${allRoutes.length}`);

    // Summary
    console.log("\n📊 Summary:");
    console.log(`   - Bus Stops: ${createdBusStops.length}`);
    console.log(`   - Total Routes: ${allRoutes.length}`);
    console.log(`\n   Routes by group:`);
    for (const route of routeData) {
      const stops = route.lo_trinh_chieu_di
        .split("–")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      const routeCount = stops.length - 1; // Number of routes = stops - 1
      console.log(
        `   - Tuyến ${route.tuyen}: ${routeCount} routes (${stops.length} điểm dừng)`
      );
    }

    // Show some examples
    console.log(`\n   Example bus stops:`);
    const examples = createdBusStops.slice(0, 5);
    for (const busStop of examples) {
      console.log(
        `   - ${busStop.name}: ${busStop.routes.length} routes`
      );
    }

    console.log("\n🎉 Migration completed successfully!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error during migration:", error);
    process.exit(1);
  }
}

migrate();
