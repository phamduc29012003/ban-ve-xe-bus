import express from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validation";
import { chatWithGemini } from "../controllers/chatController";

const router = express.Router();

// Chat with Gemini AI
router.post(
  "/",
  [
    body("message")
      .notEmpty()
      .withMessage("Tin nhắn là bắt buộc")
      .isString()
      .withMessage("Tin nhắn phải là chuỗi ký tự"),
  ],
  validate,
  chatWithGemini
);

export default router;

