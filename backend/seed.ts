/**
 * Database Seeding Script
 * Run this script to populate the database with sample data
 *
 * Usage: npx ts-node seed.ts
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./src/models/User";
import { BusStop } from "./src/models/BusStop";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/bus-stop-scheduler";

// Helper function to create seats
const createSeats = (totalSeats: number = 30) => {
  const seats = [];
  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      id: `seat_${i}`,
      number: i.toString().padStart(2, "0"),
      isBooked: false,
    });
  }
  return seats;
};

// Helper function to create schedule
const createSchedule = (time: string, id: string) => {
  const seats = createSeats();
  return {
    id,
    time,
    seats,
    totalSeats: 30,
    availableSeats: 30,
  };
};

async function seed() {
  try {
    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await BusStop.deleteMany({});
    console.log("🧹 Cleared existing data");

    // Create sample users
    // Note: Password will be automatically hashed by the User model's pre-save middleware
    const users = await User.create([
      {
        name: "Nguyễn Văn An",
        email: "user@example.com",
        phone: "0123456789",
        password: "123456", // Will be hashed by middleware
        role: "user",
        memberSince: "2024",
      },
      {
        name: "Trần Thị Bình",
        email: "admin@example.com",
        phone: "0987654321",
        password: "123456", // Will be hashed by middleware
        role: "admin",
        memberSince: "2024",
      },
    ]);
    console.log("✅ Created sample users");
    console.log("   👤 User: user@example.com (password: 123456)");
    console.log("   👑 Admin: admin@example.com (password: 123456)");

    // Create sample bus stops
    const busStops = await BusStop.create([
      {
        name: "Trạm Hà Đông",
        location: "Đường Lê Lợi, Quận 1, TP.HCM",
        isActive: true,
        routes: [
          {
            id: "r1",
            name: "Tuyến 01",
            destination: "Yên Nghĩa - Xuân Mai",
            schedule: [
              createSchedule("05:30", "s1"),
              createSchedule("06:00", "s2"),
              createSchedule("06:30", "s3"),
              createSchedule("07:00", "s4"),
              createSchedule("07:30", "s5"),
              createSchedule("08:00", "s6"),
            ],
          },
          {
            id: "r2",
            name: "Tuyến 02",
            destination: "Bến Thành - Sân bay Tân Sơn Nhất",
            schedule: [
              createSchedule("05:45", "s11"),
              createSchedule("06:15", "s12"),
              createSchedule("06:45", "s13"),
              createSchedule("07:15", "s14"),
              createSchedule("07:45", "s15"),
            ],
          },
        ],
      },
      {
        name: "Trạm Đại học Quốc gia",
        location: "Đường Võ Văn Ngân, Thủ Đức, TP.HCM",
        isActive: true,
        routes: [
          {
            id: "r3",
            name: "Tuyến 50",
            destination: "Đại học Quốc gia - Ga Metro Bến Thành",
            schedule: [
              createSchedule("06:00", "s21"),
              createSchedule("06:30", "s22"),
              createSchedule("07:00", "s23"),
              createSchedule("07:30", "s24"),
              createSchedule("08:00", "s25"),
            ],
          },
        ],
      },
      {
        name: "Trạm Chợ Lớn",
        location: "Đường Nguyễn Trãi, Quận 5, TP.HCM",
        isActive: true,
        routes: [
          {
            id: "r5",
            name: "Tuyến 19",
            destination: "Chợ Lớn - Bến xe Chợ Đầm",
            schedule: [
              createSchedule("05:30", "s41"),
              createSchedule("06:00", "s42"),
              createSchedule("06:30", "s43"),
              createSchedule("07:00", "s44"),
            ],
          },
        ],
      },
      {
        name: "Trạm Ga Metro Bến Thành",
        location: "Đường Nguyễn Huệ, Quận 1, TP.HCM",
        isActive: true,
        routes: [
          {
            id: "r6",
            name: "Tuyến 03",
            destination: "Ga Metro Bến Thành - Công viên Lê Văn Tám",
            schedule: [
              createSchedule("06:00", "s51"),
              createSchedule("06:30", "s52"),
              createSchedule("07:00", "s53"),
            ],
          },
        ],
      },
      {
        name: "Trạm Bến xe Miền Tây",
        location: "Đường Kinh Dương Vương, Quận Bình Tân, TP.HCM",
        isActive: true,
        routes: [
          {
            id: "r8",
            name: "Tuyến 05",
            destination: "Bến xe Miền Tây - Trung tâm TP.HCM",
            schedule: [
              createSchedule("05:00", "s71"),
              createSchedule("05:30", "s72"),
              createSchedule("06:00", "s73"),
              createSchedule("06:30", "s74"),
            ],
          },
        ],
      },
    ]);
    console.log("✅ Created sample bus stops");

    console.log("🎉 Database seeding completed successfully!");
    console.log("\n📝 Sample credentials:");
    console.log("Email: user@example.com");
    console.log("Password: 123456");
    console.log("\nEmail: admin@example.com");
    console.log("Password: 123456");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
