import express from "express";
import { createNotice, getAllNotices, deleteNotice } from "../controllers/noticeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/create",
  authMiddleware,
  authorizeRoles("admin"),
  createNotice
);

router.get(
  "/",
  authMiddleware,
  authorizeRoles(
    "admin",
    "teacher",
    "student",
    "parent"
  ),
  getAllNotices
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteNotice
);

export default router;