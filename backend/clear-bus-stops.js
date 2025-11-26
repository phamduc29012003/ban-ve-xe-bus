// Script to clear all bus stops and routes from database
const mongoose = require("mongoose");

async function clearBusStops() {
  try {
    // Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/bus-stop-scheduler");
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db;

    // Delete all bus stops
    const busStopsResult = await db.collection("busstops").deleteMany({});
    console.log(`✅ Deleted ${busStopsResult.deletedCount} bus stops`);

    // Delete all bookings (since they reference bus stops)
    const bookingsResult = await db.collection("bookings").deleteMany({});
    console.log(`✅ Deleted ${bookingsResult.deletedCount} bookings`);

    console.log("\n✅ All bus stops and bookings cleared!");
    console.log("You can now add new bus stops manually via the admin panel.");
  } catch (error) {
    console.error("❌ Error clearing data:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n✅ Database connection closed");
    process.exit(0);
  }
}

clearBusStops();
