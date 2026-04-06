import express from "express";
import {
  createSession,
  getMySessions,
  getSessionById,
  updateSession,
} from "../controller/session-controller.js";
import { protect } from "../middlewares/auth-middleware.js";

const router = express.Router();

router.post("/create", protect, createSession);
router.get("/my-sessions", protect, getMySessions);
router.get("/:id", protect, getSessionById);
router.put("/:id", protect, updateSession);

export default router;
