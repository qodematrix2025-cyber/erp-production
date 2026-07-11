import express from "express";
import { createEvent, getAllEvents, getSingleEvent, updateEvent, deleteEvent } from "../controllers/eventController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
    "/create",
    
    authMiddleware,

    authorizeRoles("admin"),

    createEvent
)

router.get(
   "/",
   authMiddleware,
   getAllEvents
);

router.get(
   "/:eventId",
   authMiddleware,
   getSingleEvent
);

router.put(
   "/:eventId",
   authMiddleware,
   authorizeRoles("admin"),
   updateEvent
);

router.delete(
   "/:eventId",
   authMiddleware,
   authorizeRoles("admin"),
   deleteEvent
);

export default router;