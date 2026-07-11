import express from "express";
import {
  linkParentToStudent,
  getMyChildProfile,
  getMyChildAttendance,
  getMyChildFees,
  getMyChildBooks,
  getMyChildReportCard,
} from "../controllers/parentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/link-student",
  authMiddleware,
  authorizeRoles("admin"),
  linkParentToStudent,
);

router.get(
  "/my-child",
  authMiddleware,
  authorizeRoles("parent"),
  getMyChildProfile,
);

router.get(
  "/attendance",
  authMiddleware,
  authorizeRoles("parent"),
  getMyChildAttendance,
);

router.get("/books", authMiddleware, authorizeRoles("parent"), getMyChildBooks);

router.get(
  "/report-card",
  authMiddleware,
  authorizeRoles("parent"),
  getMyChildReportCard,
);

router.get("/fees", authMiddleware, authorizeRoles("parent"), getMyChildFees);
export default router;
