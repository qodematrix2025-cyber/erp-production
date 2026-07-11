import express from "express";
import {
  markAttendance,
  getStudentAttendance,
  getClassAttendanceReport,
  getMyAttendance,
  getAllAttendance,
  getTeacherAttendance,
  teacherCheckIn,
  teacherCheckOut,
  getTodayTeacherAttendance,
  getTeacherAttendanceRecords,
  getStudentSubjectAttendanceReport,
} from "../controllers/attendanceController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/mark", authMiddleware, authorizeRoles("teacher"), markAttendance);

router.get(
  "/student/:studentId",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentAttendance,
);

router.get(
  "/class-report/:classId",
  authMiddleware,
  authorizeRoles("admin"),
  getClassAttendanceReport,
);

router.get(
  "/my-attendance",
  authMiddleware,
  authorizeRoles("student"),
  getMyAttendance,
);

router.get("/", authMiddleware, authorizeRoles("admin"), getAllAttendance);

router.get(
  "/teacher-records",
  authMiddleware,
  authorizeRoles("teacher"),
  getTeacherAttendance,
);

router.post(
  "/teacher/check-in",
  authMiddleware,
  authorizeRoles("teacher"),
  teacherCheckIn,
);

router.put(
  "/teacher/check-out",
  authMiddleware,
  authorizeRoles("teacher"),
  teacherCheckOut,
);

router.get(
  "/teacher/today",
  authMiddleware,
  authorizeRoles("teacher"),
  getTodayTeacherAttendance,
);

router.get(
  "/teachers",
  authMiddleware,
  authorizeRoles("admin"),
  getTeacherAttendanceRecords,
);

router.get(
  "/student-subject-report/:studentId",
  authMiddleware,
  authorizeRoles("teacher", "admin"),
  getStudentSubjectAttendanceReport,
);

export default router;
