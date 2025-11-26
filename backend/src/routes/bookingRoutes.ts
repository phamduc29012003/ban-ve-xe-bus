import express from "express";
import { body } from "express-validator";
import { authenticate } from "../middleware/auth";
import { authorizeRoles } from "../middleware/authorize";
import { validate } from "../middleware/validation";
import {
  getBookings,
  getMyBookings,
  getBooking,
  createBooking,
  cancelBooking,
  deleteBooking,
  updateBooking,
} from "../controllers/bookingController";

const router = express.Router();

// Get all bookings (Admin)
router.get("/", authenticate, authorizeRoles("admin"), getBookings);

// Get my bookings
router.get("/my", authenticate, getMyBookings);

// Get single booking
router.get("/:id", authenticate, getBooking);

// Create booking
router.post(
  "/",
  authenticate,
  [
    body("busStopId").notEmpty().withMessage("Bus Stop ID là bắt buộc"),
    body("routeId").notEmpty().withMessage("Route ID là bắt buộc"),
    body("scheduleId").notEmpty().withMessage("Schedule ID là bắt buộc"),
    body("seatId").notEmpty().withMessage("Seat ID là bắt buộc"),
    body("seatNumber").notEmpty().withMessage("Seat Number là bắt buộc"),
    body("passengerName")
      .trim()
      .notEmpty()
      .withMessage("Tên hành khách là bắt buộc"),
    body("travelDate").notEmpty().withMessage("Ngày đi là bắt buộc"),
  ],
  validate,
  createBooking
);

// Cancel booking
router.put("/:id/cancel", authenticate, cancelBooking);

// Update booking (Admin)
router.put("/:id", authenticate, authorizeRoles("admin"), updateBooking);

// Delete booking (Admin)
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteBooking);

export default router;
