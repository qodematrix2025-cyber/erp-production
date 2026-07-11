import express from "express";
import {
  createTimeSlot,
  getTimeSlots,
  deleteTimeSlot,
  updateTimeSlot,
  generateDefaultSlots
} from "../controllers/timetableSlotController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/create",
  authMiddleware,
  authorizeRoles("admin"),
  createTimeSlot
);

router.get(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  getTimeSlots
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteTimeSlot
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateTimeSlot
);

router.post(
  "/generate-default",
  authMiddleware,
  authorizeRoles("admin"),
  generateDefaultSlots
);

export default router;