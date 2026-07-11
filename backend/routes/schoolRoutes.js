import express from "express";

import { createSchool, updateSchool, getSchools, deleteSchool } from "../controllers/schoolController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router()

router.post("/create", authMiddleware, authorizeRoles("superAdmin"), createSchool);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("superAdmin"),
  updateSchool
);

router.get(
  "/",
  authMiddleware,
  authorizeRoles("superAdmin"),
  getSchools
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("superAdmin"),
  deleteSchool
);
export default router;
