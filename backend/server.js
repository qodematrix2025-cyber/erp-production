import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import schoolRoutes from "./routes/schoolRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import marksRoutes from "./routes/marksRoutes.js";
import feesRoutes from "./routes/feesRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import timetableSlotRoutes from "./routes/timetableSlotRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import assignmentSubmissionRoutes from "./routes/assignmentSubmissionRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import bookIssueRoutes from "./routes/bookIssueRoutes.js";
import parentRoutes from "./routes/parentRoutes.js";
import salaryRoutes from "./routes/salaryRoutes.js";
import User from "./models/user.js";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const allowedOrigins = [
  // "https://qmts.online",
  // "http://qmts.online",
  // "https://www.qmts.online",
  // "http://www.qmts.online",
  "https://qodematrixerp.online",
  "http://qodematrixerp.online",
  "https://www.qodematrixerp.online",
  "http://www.qodematrixerp.online",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5175",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

app.enable("trust proxy");

app.use((req, res, next) => {
  if (
    process.env.NODE_ENV === "production" &&
    req.headers["x-forwarded-proto"] &&
    req.headers["x-forwarded-proto"] !== "https"
  ) {
    return res.redirect(`https://${req.headers.host}${req.originalUrl}`);
  }
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS origin not allowed: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);

app.use("/api/schools", schoolRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/marks", marksRoutes);
app.use("/api/fees", feesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/timetable-slots", timetableSlotRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/assignment-submissions", assignmentSubmissionRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/book-issues", bookIssueRoutes);
app.use("/api/parents", parentRoutes);
app.use("/api/salaries", salaryRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

if (process.env.NODE_ENV === "production") {
  app.use("/api", (req, res) => {
    res.status(404).json({ message: "API route not found" });
  });

  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}

// Seed a Super Admin user at startup if none exists
const seedSuperAdmin = async () => {
  try {
    console.log("Starting seed super admin process...");
    const existing = await User.findOne({ role: "superAdmin" });

    const email = (
      process.env.SUPER_ADMIN_EMAIL || "superadmin@example.com"
    ).toLowerCase();
    const password = process.env.SUPER_ADMIN_PASSWORD || "SuperAdmin123!";
    const name = process.env.SUPER_ADMIN_NAME || "Super Admin";

    console.log("Super Admin config:", { email, name });

    if (existing) {
      console.log("Super Admin already exists");
      let needsUpdate = false;

      if (process.env.SUPER_ADMIN_EMAIL && existing.email !== email) {
        existing.email = email;
        needsUpdate = true;
      }

      if (process.env.SUPER_ADMIN_NAME && existing.name !== name) {
        existing.name = name;
        needsUpdate = true;
      }

      if (process.env.SUPER_ADMIN_PASSWORD) {
        const passwordMatch = await bcrypt.compare(password, existing.password);
        if (!passwordMatch) {
          existing.password = await bcrypt.hash(password, 10);
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        await existing.save();
        console.log("Updated Super Admin credentials:", {
          email: existing.email,
          name: existing.name,
        });
      }

      return;
    }

    console.log("Creating new Super Admin...");
    const hashed = await bcrypt.hash(password, 10);

    const superAdmin = await User.create({
      name,
      email,
      password: hashed,
      role: "superAdmin",
    });

    console.log("✓ Created Super Admin:", {
      email: superAdmin.email,
      password,
      id: superAdmin._id,
    });
  } catch (err) {
    console.error("✗ Failed to seed super admin:", err.message);
    console.error("Error details:", err);
  }
};

const repairStudentUniqueIdIndex = async () => {
  await User.updateMany(
    { studentUniqueId: null },
    { $unset: { studentUniqueId: 1 } },
  );
  await User.syncIndexes();
};

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB();
    await repairStudentUniqueIdIndex();
    await seedSuperAdmin();
    app.listen(PORT, () => {
      console.log(`server is running on Port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

start();
