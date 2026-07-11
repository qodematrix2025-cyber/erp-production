import express from "express";
import { issueBook, returnBook, getAllIssuedBooks, getMyIssuedBooks, markFinePaid, getPendingBooks, getBookHistory } from "../controllers/bookIssueController.js";
import authMiddleware from "../middleware/authMiddleware.js"
import authorizeRoles from "../middleware/roleMiddleware.js"

const router = express.Router();

router.post(
    "/issue",
    authMiddleware,
    authorizeRoles("admin"),
    issueBook
);

router.put(
  "/return/:issueId",
  authMiddleware,
  authorizeRoles("admin"),
  returnBook
);

router.get(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  getAllIssuedBooks
);

router.get(
  "/my-books",
  authMiddleware,
  authorizeRoles("student"),
  getMyIssuedBooks
);

router.put(
  "/fine-paid/:issueId",
  authMiddleware,
  authorizeRoles("admin"),
  markFinePaid
);

router.get(
    "/pending",
    authMiddleware,
    authorizeRoles("admin"),
    getPendingBooks
);

router.get(
  "/history",
  authMiddleware,
  authorizeRoles("admin"),
  getBookHistory
);

export default router;