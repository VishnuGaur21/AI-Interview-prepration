import express from "express";
import User from "../models/user-model.js";
import ChatHistory from "../models/chat-model.js";
import CodingSubmission from "../models/coding-submission-model.js";
import Resume from "../models/resume-model.js";
import UserProgress from "../models/user-progress-model.js";
import Leaderboard from "../models/leaderboard-model.js";
import { verifyToken } from "../middlewares/auth-middleware.js";

const router = express.Router();

/**
 * GET /api/dashboard - Get user dashboard data
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📊 Fetching dashboard data for user:", userId);

    // Get user data
    const user = await User.findById(userId).select("-password");

    // Get statistics
    const totalCodingProblems = await CodingSubmission.countDocuments({ 
      userId, 
      isCorrect: true 
    });

    const totalResumes = await Resume.countDocuments({ userId });
    
    const userProgress = await UserProgress.findOne({ userId });
    
    const userLeaderboard = await Leaderboard.findOne({ userId });

    // Get recent chat sessions
    const recentChats = await ChatHistory.find({ userId })
      .sort({ lastMessageAt: -1 })
      .limit(5)
      .select("sessionId title lastMessageAt");

    // Calculate this week's activity
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const thisWeekSubmissions = await CodingSubmission.countDocuments({
      userId,
      submittedAt: { $gte: oneWeekAgo }
    });

    const dashboardData = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        location: user.location,
        yearsExperience: user.yearsExperience
      },
      stats: {
        totalProblemsResolved: totalCodingProblems,
        totalResumes: totalResumes,
        averageScore: user.averageScore || 0,
        totalInterviews: user.totalInterviews || 0,
        thisWeekActivity: thisWeekSubmissions
      },
      progress: userProgress ? {
        totalStudyHours: userProgress.totalStudyHours,
        weakAreas: userProgress.weakAreas,
        strongAreas: userProgress.strongAreas
      } : {
        totalStudyHours: 0,
        weakAreas: [],
        strongAreas: []
      },
      leaderboard: userLeaderboard ? {
        rank: userLeaderboard.rank,
        overallScore: userLeaderboard.overallScore,
        tier: userLeaderboard.tier
      } : {
        rank: 0,
        overallScore: 0,
        tier: "bronze"
      },
      recentChats: recentChats,
      subscription: user.subscription
    };

    console.log("✅ Dashboard data fetched");
    res.status(200).json({
      success: true,
      data: dashboardData,
      message: "Dashboard data retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: `Dashboard error: ${error.message}`
    });
  }
});

/**
 * GET /api/dashboard/weekly - Get weekly statistics
 */
router.get("/weekly", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📈 Fetching weekly stats for user:", userId);

    const userProgress = await UserProgress.findOne({ userId });

    if (!userProgress) {
      return res.status(200).json({
        success: true,
        data: {
          currentWeek: {
            questionsCompleted: 0,
            codingScore: 0,
            interviewScore: 0,
            tasksCompleted: 0,
            studyHours: 0
          },
          previousWeek: {
            questionsCompleted: 0,
            codingScore: 0,
            interviewScore: 0,
            tasksCompleted: 0,
            studyHours: 0
          }
        }
      });
    }

    const currentWeek = userProgress.weeklyStats[userProgress.weeklyStats.length - 1] || {};
    const previousWeek = userProgress.weeklyStats[userProgress.weeklyStats.length - 2] || {};

    console.log("✅ Weekly stats fetched");
    res.status(200).json({
      success: true,
      data: {
        currentWeek,
        previousWeek,
        improvement: currentWeek.studyHours && previousWeek.studyHours 
          ? ((currentWeek.studyHours - previousWeek.studyHours) / previousWeek.studyHours * 100).toFixed(2)
          : 0
      }
    });
  } catch (error) {
    console.error("❌ Weekly stats error:", error);
    res.status(500).json({
      success: false,
      message: `Weekly stats error: ${error.message}`
    });
  }
});

/**
 * GET /api/dashboard/monthly - Get monthly statistics
 */
router.get("/monthly", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📊 Fetching monthly stats for user:", userId);

    const userProgress = await UserProgress.findOne({ userId });

    if (!userProgress || userProgress.monthlyStats.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          months: [],
          average: {
            questionsCompleted: 0,
            codingScore: 0,
            studyHours: 0
          }
        }
      });
    }

    const last6Months = userProgress.monthlyStats.slice(-6);
    
    const averages = {
      questionsCompleted: (last6Months.reduce((sum, m) => sum + m.questionsCompleted, 0) / last6Months.length).toFixed(0),
      codingScore: (last6Months.reduce((sum, m) => sum + m.codingScore, 0) / last6Months.length).toFixed(2),
      studyHours: (last6Months.reduce((sum, m) => sum + m.studyHours, 0) / last6Months.length).toFixed(1)
    };

    console.log("✅ Monthly stats fetched");
    res.status(200).json({
      success: true,
      data: {
        months: last6Months,
        average: averages
      }
    });
  } catch (error) {
    console.error("❌ Monthly stats error:", error);
    res.status(500).json({
      success: false,
      message: `Monthly stats error: ${error.message}`
    });
  }
});

/**
 * PUT /api/dashboard/profile - Update user profile
 */
router.put("/profile", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, bio, avatar, location, yearsExperience, interviewPreferences } = req.body;

    console.log("✏️ Updating user profile for:", userId);

    const user = await User.findByIdAndUpdate(
      userId,
      {
        ...(name && { name }),
        ...(bio && { bio }),
        ...(avatar && { avatar }),
        ...(location && { location }),
        ...(yearsExperience !== undefined && { yearsExperience }),
        ...(interviewPreferences && { interviewPreferences })
      },
      { new: true }
    ).select("-password");

    console.log("✅ Profile updated");
    res.status(200).json({
      success: true,
      data: user,
      message: "Profile updated successfully"
    });
  } catch (error) {
    console.error("❌ Profile update error:", error);
    res.status(500).json({
      success: false,
      message: `Profile update error: ${error.message}`
    });
  }
});

export default router;
