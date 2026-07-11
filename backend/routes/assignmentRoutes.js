import express from "express";
import { createAssignment, getAssignments, updateAssignment, deleteAssignment, getStudentAssignments,  } from "../controllers/assignmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(

    "/create",

    authMiddleware,

    roleMiddleware( "teacher"),

    createAssignment

);

router.get(

    "/class/:classId",

    authMiddleware,

    roleMiddleware("admin", "teacher"),

    getAssignments

);

router.put(
  "/:assignmentId",
  authMiddleware,
  roleMiddleware("teacher"),
  updateAssignment
);

router.delete(
  "/:assignmentId",
  authMiddleware,
  roleMiddleware("teacher"),
  deleteAssignment
);

router.get(
  "/student",
  authMiddleware,
  roleMiddleware("student"),
  getStudentAssignments
);


export default router;