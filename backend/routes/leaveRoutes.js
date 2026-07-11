import express from "express";
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  getChildLeaves,
} from "../controllers/leaveController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/apply",

  authMiddleware,

  authorizeRoles("student", "teacher"),

  applyLeave,
);

router.get(
  "/my-leaves",

  authMiddleware,

  authorizeRoles("student", "teacher"),

  getMyLeaves,
);

router.get(
  "/all",

  authMiddleware,

  authorizeRoles("admin"),

  getAllLeaves,
);

router.put(
  "/approve/:leaveId",

  authMiddleware,

  authorizeRoles("admin"),

  approveLeave,
);

router.put(
  "/reject/:leaveId",

  authMiddleware,

  authorizeRoles("admin"),

  rejectLeave,
);

router.get("/child", authMiddleware, authorizeRoles("parent"), getChildLeaves);

export default router;
