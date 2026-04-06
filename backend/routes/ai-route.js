import express from "express";
import {
  generateInterviewQuestions,
  generateConceptExplanation,
  generateFeedback
} from "../controller/ai-controller.js";
import { jarvisChat } from "../controller/jarvis-controller.js";
import { protect } from "../middlewares/auth-middleware.js";

const router = express.Router();

// AI Routes
router.post("/generate-questions", protect, generateInterviewQuestions);
router.post("/generate-explanation", protect, generateConceptExplanation);
router.post("/generate-feedback", protect, generateFeedback);

// Jarvis Chat Route
router.post("/jarvis-chat", protect, jarvisChat);

export default router;