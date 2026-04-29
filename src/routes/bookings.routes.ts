import { Router } from "express";
import { createBooking, cancelBooking, getUserBookings } from "../controllers/bookings.controller";
import { authenticate, requireGuest } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authenticate, requireGuest, createBooking);
router.get("/my-bookings", authenticate, getUserBookings);
router.delete("/:id", authenticate, cancelBooking);

export default router;