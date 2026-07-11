import express from "express";
import { submitAssignment, getAssignmentSubmissions, reviewSubmission, getMySubmissions, getAdminAssignmentSubmissions, getParentAssignmentSubmissions} from "../controllers/assignmentSubmissionController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import uploadAssignment from "../middleware/uploadAssignment.js";

const router = express.Router();
router.post(
    "/submit",

    authMiddleware,

    authorizeRoles("student"),

    uploadAssignment.single("attachment"),

    submitAssignment
);

router.get(
    "/assignment/:assignmentId",

    authMiddleware,

    authorizeRoles("admin", "teacher"),

    getAssignmentSubmissions

);

router.put(

   "/review/:submissionId",

   authMiddleware,

   authorizeRoles("admin", "teacher"),

   reviewSubmission

);

router.get(
  "/my-submissions",
  authMiddleware,
  authorizeRoles("student"),
  getMySubmissions
);

router.get(
  "/admin/:assignmentId",
  authMiddleware,
  authorizeRoles("admin"),
  getAdminAssignmentSubmissions
);

router.get(
  "/parent",
  authMiddleware,
  authorizeRoles("parent"),
  getParentAssignmentSubmissions
);

export default router;