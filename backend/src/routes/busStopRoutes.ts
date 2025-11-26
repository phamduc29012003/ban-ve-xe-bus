import express from "express";
import { body } from "express-validator";
import { authenticate } from "../middleware/auth";
import { authorizeRoles } from "../middleware/authorize";
import { validate } from "../middleware/validation";
import {
  getBusStops,
  getBusStop,
  createBusStop,
  updateBusStop,
  deleteBusStop,
  bookSeat,
  cancelSeat,
  addRouteToBusStop,
} from "../controllers/busStopController";

const router = express.Router();

// Get all bus stops
router.get("/", getBusStops);

// Get single bus stop
router.get("/:id", getBusStop);

// Book a seat
router.post(
  "/book-seat",
  authenticate,
  [
    body("busStopId").notEmpty().withMessage("Bus Stop ID là bắt buộc"),
    body("routeId").notEmpty().withMessage("Route ID là bắt buộc"),
    body("scheduleId").notEmpty().withMessage("Schedule ID là bắt buộc"),
    body("seatId").notEmpty().withMessage("Seat ID là bắt buộc"),
  ],
  validate,
  bookSeat
);

// Cancel seat booking
router.post(
  "/cancel-seat",
  authenticate,
  [
    body("busStopId").notEmpty().withMessage("Bus Stop ID là bắt buộc"),
    body("routeId").notEmpty().withMessage("Route ID là bắt buộc"),
    body("scheduleId").notEmpty().withMessage("Schedule ID là bắt buộc"),
    body("seatId").notEmpty().withMessage("Seat ID là bắt buộc"),
  ],
  validate,
  cancelSeat
);

// Create bus stop (Admin only - add role check later)
router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  [
    body("name").notEmpty().withMessage("Tên trạm xe buýt là bắt buộc"),
    body("location").notEmpty().withMessage("Địa chỉ là bắt buộc"),
  ],
  validate,
  createBusStop
);

// Update bus stop (Admin only)
router.put("/:id", authenticate, authorizeRoles("admin"), updateBusStop);

// Delete bus stop (Admin only)
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteBusStop);

// Add route to bus stop (Admin)
router.post(
  "/:id/routes",
  authenticate,
  authorizeRoles("admin"),
  [
    body("name").notEmpty().withMessage("Tên tuyến là bắt buộc"),
    body("destination").notEmpty().withMessage("Điểm đến là bắt buộc"),
    body("scheduleTimes")
      .optional()
      .isArray()
      .withMessage("scheduleTimes phải là mảng thời gian"),
  ],
  validate,
  addRouteToBusStop
);

export default router;
