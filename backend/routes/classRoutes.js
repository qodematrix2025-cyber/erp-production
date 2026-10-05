import express from "express";
import {
  createClass,
  assignClassTeacher,
  assignStudentToClass,
  getStudentsForRollAssignment,
  assignRollNumbersToClass,
  getClasses,
  deleteClass,
  updateClass,
} from "../controllers/classControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/create", authMiddleware, authorizeRoles("admin"), createClass);

router.put(
  "/assign-teacher",

  authMiddleware,

  authorizeRoles("admin"),

  assignClassTeacher,
);

router.put(
  "/assign-student",

  authMiddleware,

  authorizeRoles("admin", "teacher"),

  assignStudentToClass,
);

router.get(
  "/roll-numbers/:classId",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentsForRollAssignment,
);

router.put(
  "/assign-roll-numbers",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  assignRollNumbersToClass,
);

router.get(
  "/classes",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getClasses,
);

router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteClass);

router.put("/:id", authMiddleware, authorizeRoles("admin"), updateClass);

export default router;
