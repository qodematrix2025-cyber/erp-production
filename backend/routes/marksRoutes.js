import express from "express";
import {
  addMarks,
  getStudentResults,
  getResultPercentage,
  getClassTopper,
  updateMarks,
  deleteMarks,
  getStudentReportCard,
  getMyReportCard,
  getAllMarks,
  getTeacherMarks
} from "../controllers/marksController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, authorizeRoles( "teacher"), addMarks);

router.get(
  "/student/:studentId",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentResults,
);

router.get(
  "/percentage/:studentId",

  authMiddleware,

  authorizeRoles("admin"),

  getResultPercentage,
);

router.get(

   "/topper/:classId",

   authMiddleware,

   authorizeRoles("admin"),

   getClassTopper

);

router.put(

   "/update/:marksId",

   authMiddleware,

   authorizeRoles("teacher"),

   updateMarks

);

router.delete(

   "/delete/:marksId",

   authMiddleware,

   authorizeRoles( "teacher"),

   deleteMarks

);

router.get(
  "/report-card/:studentId",
  authMiddleware,
  authorizeRoles("admin", "teacher"),
  getStudentReportCard
)

router.get(
  "/my-report-card",
  authMiddleware,
  authorizeRoles("student"),
  getMyReportCard
);

router.get(
  "/all",
  authMiddleware,
  authorizeRoles("admin"),
  getAllMarks
);

router.get(
  "/teacher-marks",
  authMiddleware,
  authorizeRoles("teacher"),
  getTeacherMarks
);
export default router;
