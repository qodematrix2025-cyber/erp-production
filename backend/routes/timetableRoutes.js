import express from "express";
import {
  addTimetable,
  getClassTimetable,
  getAllTimetables,
  getTeacherTimetable,
  getParentTimetable,
  getStudentTimetable,
  deleteTimetable,
  updateTimetable
} from "../controllers/timetableController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Add Timetable (Admin)
router.post("/create", authMiddleware, authorizeRoles("admin"), addTimetable);

// Get All Timetables (Admin)
router.get("/", authMiddleware, authorizeRoles("admin"), getAllTimetables);

// Get Timetable of a Particular Class (Admin)
router.get(
  "/class/:classId",
  authMiddleware,
  authorizeRoles("admin"),
  getClassTimetable,
);

// Teacher
router.get(
  "/teacher",
  authMiddleware,
  authorizeRoles("teacher"),
  getTeacherTimetable,
);

// Student
router.get(
  "/student",
  authMiddleware,
  authorizeRoles("student"),
  getStudentTimetable,
);

// Parent
router.get(
  "/parent",
  authMiddleware,
  authorizeRoles("parent"),
  getParentTimetable,
);

// Delete Timetable (Admin)
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteTimetable);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateTimetable
);

export default router;
