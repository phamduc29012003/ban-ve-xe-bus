import express from "express";
import { body } from "express-validator";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validation";
import {
  register,
  login,
  getMe,
  updateProfile,
} from "../controllers/authController";

const router = express.Router();

// Register
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Tên là bắt buộc"),
    body("email").isEmail().withMessage("Email không hợp lệ"),
    body("phone").trim().notEmpty().withMessage("Số điện thoại là bắt buộc"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Mật khẩu phải có ít nhất 6 ký tự"),
  ],
  validate,
  register
);

// Login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email không hợp lệ"),
    body("password").notEmpty().withMessage("Mật khẩu là bắt buộc"),
  ],
  validate,
  login
);

// Get current user
router.get("/me", authenticate, getMe);

// Update profile
router.put(
  "/me",
  authenticate,
  [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Tên không được để trống"),
    body("phone")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Số điện thoại không được để trống"),
  ],
  validate,
  updateProfile
);

export default router;
