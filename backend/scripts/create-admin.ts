import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../src/models/User";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/bus-stop-scheduler";

const [, , emailArg, passwordArg, nameArg, phoneArg] = process.argv;

if (!emailArg || !passwordArg) {
  console.log("Usage: npm run create:admin <email> <password> [name] [phone]");
  process.exit(1);
}

const name = nameArg || "Admin User";
const phone = phoneArg || "0900000000";

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const existingUser = await User.findOne({ email: emailArg }).select(
      "+password"
    );

    if (existingUser) {
      existingUser.name = name;
      existingUser.phone = phone;
      existingUser.role = "admin";
      existingUser.password = passwordArg;
      await existingUser.save();
      console.log(`🔁 Updated existing user ${emailArg} thành admin`);
    } else {
      await User.create({
        name,
        email: emailArg,
        phone,
        password: passwordArg,
        role: "admin",
        memberSince: new Date().getFullYear().toString(),
      });
      console.log(`✨ Created new admin account: ${emailArg}`);
    }

    console.log(`🎉 Đăng nhập bằng:\n - Email: ${emailArg}\n - Password: ${passwordArg}`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin:", error);
    process.exit(1);
  }
}

createAdmin();

