import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import {
  getTeacherSalaries,
  upsertTeacherSalary,
  getMySalary,
  getLegacyTeachers,
  adoptLegacyTeacher,
} from "../controllers/salaryController.js";

const router = express.Router();

router.get("/", authMiddleware, authorizeRoles("admin"), getTeacherSalaries);
router.put(
  "/:teacherId",
  authMiddleware,
  authorizeRoles("admin"),
  upsertTeacherSalary,
);
router.get("/my", authMiddleware, authorizeRoles("teacher"), getMySalary);
router.get(
  "/legacy-teachers",
  authMiddleware,
  authorizeRoles("admin"),
  getLegacyTeachers,
);
router.put(
  "/legacy-teachers/:teacherId/adopt",
  authMiddleware,
  authorizeRoles("admin"),
  adoptLegacyTeacher,
);

export default router;
