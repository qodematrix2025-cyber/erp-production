import express from "express";
import {
  createSuperAdmin,
  loginUser,
  getMe,
  createAdmin,
  changePassword,
  resetPassword,
  createTeacher,
  createStudent,
  createParent,
  getAdmins,
  getTeachers,
  updateTeacherSupervisors,
  getStudents,
  getParents,
  deleteTeacher,
  deleteStudent,
  deleteParent,
  updateTeacher,
  updateStudent,
  updateParent,
  deleteAdmin,
  updateAdmin,
  getStudentsByClass,
  getStudentsForClassAssignment,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import uploadStudentImage from "../middleware/uploadStudentImage.js";

const router = express.Router();

router.post("/setup", createSuperAdmin);

router.post("/login", loginUser);

router.get("/me", authMiddleware, getMe);

router.put("/change-password", authMiddleware, changePassword);

router.put(
  "/reset-password/:userId",
  authMiddleware,
  authorizeRoles("superAdmin", "admin"),
  resetPassword,
);

router.get(
  "/super-admin",
  authMiddleware,
  authorizeRoles("superAdmin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Super Admin",
    });
  },
);

router.post(
  "/create-admin",
  authMiddleware,
  authorizeRoles("superAdmin"),
  createAdmin,
);

router.post(
  "/create-teacher",
  authMiddleware,
  authorizeRoles("admin"),
  createTeacher,
);

router.post(
  "/create-student",
  authMiddleware,
  authorizeRoles("admin", "teacher", "supervisor"),
  uploadStudentImage.single("studentImage"),
  createStudent,
);

router.post(
  "/create-parent",
  authMiddleware,
  authorizeRoles("admin"),
  createParent,
);

router.get("/admins", authMiddleware, authorizeRoles("superAdmin"), getAdmins);

router.get("/teachers", authMiddleware, authorizeRoles("admin"), getTeachers);

router.put(
  "/teachers/supervisors",
  authMiddleware,
  authorizeRoles("admin"),
  updateTeacherSupervisors,
);

router.get(
  "/students",
  authMiddleware,
  authorizeRoles("admin", "teacher", "supervisor"),
  getStudents,
);

router.get("/parents", authMiddleware, authorizeRoles("admin"), getParents);

router.delete(
  "/admin/:id",
  authMiddleware,
  authorizeRoles("superAdmin"),
  deleteAdmin,
);

router.delete(
  "/teacher/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteTeacher,
);

router.delete(
  "/student/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteStudent,
);

router.delete(
  "/parent/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteParent,
);

router.put(
  "/admin/:id",
  authMiddleware,
  authorizeRoles("superAdmin"),
  updateAdmin,
);

router.put(
  "/teacher/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateTeacher,
);

router.put(
  "/student/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateStudent,
);

router.put(
  "/parent/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateParent,
);

router.get(
  "/students/class/:classId",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentsByClass,
);

router.get(
  "/students/class-assignment",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentsForClassAssignment,
);

export default router;
