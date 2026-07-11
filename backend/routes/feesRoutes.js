import express from "express";
import {
  addFees,
  getStudentFees,
  getStudentFeesReport,
  getAllFees,
  getMyFees,
  updateFeeStatus,
  payMyFees,
  payChildFees
} from "../controllers/feesController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, authorizeRoles("admin"), addFees);

router.get(
  "/student/:studentId",
  authMiddleware,
  authorizeRoles("admin"),
  getStudentFees,
);

router.get(
  "/report/:studentId",

  authMiddleware,

  authorizeRoles("admin"),

  getStudentFeesReport,
);

router.get("/", authMiddleware, authorizeRoles("admin"), getAllFees);

router.get("/my-fees", authMiddleware, authorizeRoles("student"), getMyFees);

router.put(
  "/:feeId/status",
  authMiddleware,
  authorizeRoles("admin"),
  updateFeeStatus
);

router.put(
  "/pay/:feeId",
  authMiddleware,
  authorizeRoles("student"),
  payMyFees
);

router.put(
  "/parent/pay/:feeId",
  authMiddleware,
  authorizeRoles("parent"),
  payChildFees
);
export default router;
