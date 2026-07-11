import express from "express";
import {
  getAdminDashboard,
  getSuperAdminDashboard,
  getStudentDashboard,
  getTeacherDashboard,
  getParentDashboard
} from "../controllers/dashboardController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/super-admin",
  authMiddleware,
  authorizeRoles("superAdmin"),
  getSuperAdminDashboard,
);

router.get(
  "/admin",

  authMiddleware,

  authorizeRoles("admin"),

  getAdminDashboard,
);

router.get(
  "/student",
  authMiddleware,
  authorizeRoles("student"),
  getStudentDashboard
);

router.get(
  "/teacher",
  authMiddleware,
  authorizeRoles("teacher"),
  getTeacherDashboard
);

router.get(
  "/parent",
  authMiddleware,
  authorizeRoles("parent"),
  getParentDashboard
);

export default router;
