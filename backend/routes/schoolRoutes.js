import express from "express";

import {
  createSchool,
  updateSchool,
  getSchools,
  deleteSchool,
  getMyAttendanceLocation,
  updateMyAttendanceLocation,
} from "../controllers/schoolController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/create",
  authMiddleware,
  authorizeRoles("superAdmin"),
  createSchool,
);

router.get(
  "/my-attendance-location",
  authMiddleware,
  authorizeRoles("admin"),
  getMyAttendanceLocation,
);
router.put(
  "/my-attendance-location",
  authMiddleware,
  authorizeRoles("admin"),
  updateMyAttendanceLocation,
);

router.put("/:id", authMiddleware, authorizeRoles("superAdmin"), updateSchool);

router.get("/", authMiddleware, authorizeRoles("superAdmin"), getSchools);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("superAdmin"),
  deleteSchool,
);
export default router;
