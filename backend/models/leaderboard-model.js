import mongoose from "mongoose";

const LeaderboardSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true,
      unique: true
    },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    
    // Scores
    codingScore: { type: Number, default: 0 },
    interviewScore: { type: Number, default: 0 },
    overallScore: { type: Number, default: 0 },
    
    // Coding metrics
    codingStats: {
      problemsSolved: { type: Number, default: 0 },
      easySolved: { type: Number, default: 0 },
      mediumSolved: { type: Number, default: 0 },
      hardSolved: { type: Number, default: 0 },
      totalSubmissions: { type: Number, default: 0 },
      successRate: { type: Number, default: 0 },
      averageScore: { type: Number, default: 0 }
    },
    
    // Interview metrics
    interviewStats: {
      interviewsCompleted: { type: Number, default: 0 },
      averageScore: { type: Number, default: 0 },
      topicsStrength: { type: Map, of: Number, default: {} },
      topicsWeakness: { type: Map, of: Number, default: {} }
    },
    
    // Activity
    taskCompletion: { type: Number, default: 0 },
    loginStreak: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },
    
    // Rankings
    rank: { type: Number, default: 0 },
    weeklyRank: { type: Number, default: 0 },
    monthlyRank: { type: Number, default: 0 },
    
    tier: { 
      type: String, 
      enum: ["bronze", "silver", "gold", "platinum", "diamond"], 
      default: "bronze" 
    },
    
    lastUpdated: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Index for leaderboard queries
LeaderboardSchema.index({ overallScore: -1 });
LeaderboardSchema.index({ "codingStats.problemsSolved": -1 });

const Leaderboard = mongoose.model("Leaderboard", LeaderboardSchema);
export default Leaderboard;
