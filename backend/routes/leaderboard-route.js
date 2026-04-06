import express from "express";
import Leaderboard from "../models/leaderboard-model.js";
import { verifyToken } from "../middlewares/auth-middleware.js";

const router = express.Router();

/**
 * GET /api/leaderboard - Get global leaderboard
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const { sortBy = "overallScore", limit = 50, page = 1 } = req.query;
    console.log("🏆 Fetching global leaderboard...");

    const skip = (page - 1) * limit;
    const sortOptions = {};
    sortOptions[sortBy] = -1;

    const leaderboard = await Leaderboard.find()
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select("-createdAt -updatedAt");

    const total = await Leaderboard.countDocuments();

    // Add rank
    const leaderboardWithRank = leaderboard.map((entry, index) => ({
      ...entry.toObject(),
      rank: skip + index + 1
    }));

    console.log("✅ Leaderboard fetched:", leaderboardWithRank.length);
    res.status(200).json({
      success: true,
      data: leaderboardWithRank,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      message: "Leaderboard retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Leaderboard fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Leaderboard fetch error: ${error.message}`
    });
  }
});

/**
 * GET /api/leaderboard/user/:userId - Get user's leaderboard position
 */
router.get("/user/:userId", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("👤 Fetching leaderboard position for user:", userId);

    const userEntry = await Leaderboard.findOne({ userId });

    if (!userEntry) {
      return res.status(404).json({
        success: false,
        message: "User not found in leaderboard"
      });
    }

    console.log("✅ User leaderboard position found");
    res.status(200).json({
      success: true,
      data: userEntry,
      message: "User leaderboard position retrieved successfully"
    });
  } catch (error) {
    console.error("❌ User leaderboard error:", error);
    res.status(500).json({
      success: false,
      message: `User leaderboard error: ${error.message}`
    });
  }
});

/**
 * GET /api/leaderboard/weekly - Get weekly leaderboard
 */
router.get("/weekly/ranking", verifyToken, async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    console.log("📅 Fetching weekly leaderboard...");

    const skip = (page - 1) * limit;

    const leaderboard = await Leaderboard.find()
      .sort({ weeklyRank: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select("userName userEmail overallScore weeklyRank tier");

    console.log("✅ Weekly leaderboard fetched:", leaderboard.length);
    res.status(200).json({
      success: true,
      data: leaderboard,
      message: "Weekly leaderboard retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Weekly leaderboard error:", error);
    res.status(500).json({
      success: false,
      message: `Weekly leaderboard error: ${error.message}`
    });
  }
});

/**
 * GET /api/leaderboard/monthly - Get monthly leaderboard
 */
router.get("/monthly/ranking", verifyToken, async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    console.log("📊 Fetching monthly leaderboard...");

    const skip = (page - 1) * limit;

    const leaderboard = await Leaderboard.find()
      .sort({ monthlyRank: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select("userName userEmail overallScore monthlyRank tier");

    console.log("✅ Monthly leaderboard fetched:", leaderboard.length);
    res.status(200).json({
      success: true,
      data: leaderboard,
      message: "Monthly leaderboard retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Monthly leaderboard error:", error);
    res.status(500).json({
      success: false,
      message: `Monthly leaderboard error: ${error.message}`
    });
  }
});

/**
 * GET /api/leaderboard/trending - Get trending users
 */
router.get("/trending", verifyToken, async (req, res) => {
  try {
    console.log("🔥 Fetching trending users...");

    const trending = await Leaderboard.find()
      .sort({ "codingStats.problemsSolved": -1 })
      .limit(10)
      .select("userName userEmail codingStats tier");

    console.log("✅ Trending users fetched");
    res.status(200).json({
      success: true,
      data: trending,
      message: "Trending users retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Trending fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Trending fetch error: ${error.message}`
    });
  }
});

export default router;
