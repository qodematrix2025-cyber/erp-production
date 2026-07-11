import express from "express";

import {
  createSubject,
  assignSubjectTeacher,
  getSubjects,
  deleteSubject,
  updateSubject,
  getMySubjects,
  getTeacherSubjects,
} from "../controllers/subjectController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/create",

  authMiddleware,

  authorizeRoles("admin"),

  createSubject,
);

router.put(
  "/assign-teacher",

  authMiddleware,

  authorizeRoles("admin"),

  assignSubjectTeacher,
);

router.get("/", authMiddleware, authorizeRoles("admin"), getSubjects);

router.put("/:id", authMiddleware, authorizeRoles("admin"), updateSubject);

router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteSubject);

router.get(
  "/my-subjects",
  authMiddleware,
  authorizeRoles("student"),
  getMySubjects,
);

router.get(
  "/teacher-subjects",
  authMiddleware,
  authorizeRoles("teacher"),
  getTeacherSubjects,
);
export default router;
