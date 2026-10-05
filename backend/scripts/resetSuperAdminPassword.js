import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/user.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MONGO_URI not set in environment (.env).");
  process.exit(1);
}

const NEW_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || "SuperAdmin123!";

const run = async () => {
  try {
    await mongoose.connect(MONGO_URI, { dbName: process.env.DB_NAME });
    console.log("Connected to MongoDB for password reset.");

    const superAdmin = await User.findOne({ role: "superAdmin" });

    if (!superAdmin) {
      console.error("No Super Admin user found.");
      process.exit(1);
    }

    const hashed = await bcrypt.hash(NEW_PASSWORD, 10);
    superAdmin.password = hashed;
    await superAdmin.save();

    console.log("Super Admin password updated for:", superAdmin.email);
    console.log("New password:", NEW_PASSWORD);
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
};

run();
