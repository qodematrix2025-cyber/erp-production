import express from "express";
import { createBook, getAllBooks, getSingleBook, updateBook, deleteBook } from "../controllers/bookController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
   "/create",
   authMiddleware,
   authorizeRoles("admin"),
   createBook
);

router.get(
  "/",
  authMiddleware,
  getAllBooks
);

router.get(
  "/:bookId",
  authMiddleware,
  getSingleBook
);

router.put(
  "/:bookId",
  authMiddleware,
  authorizeRoles("admin"),
  updateBook
);

router.delete(
  "/:bookId",
  authMiddleware,
  authorizeRoles("admin"),
  deleteBook
);

export default router;


