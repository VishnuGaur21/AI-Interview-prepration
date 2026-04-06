import mongoose from "mongoose";

const UserProgressSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true,
      unique: true
    },
    
    // Overall statistics
    totalStudyHours: { type: Number, default: 0 },
    lastStudyDate: { type: Date, default: null },
    joinDate: { type: Date, default: Date.now },
    
    // Weekly progress
    weeklyStats: [
      {
        week: { type: Number }, // Week number of year
        year: { type: Number },
        questionsCompleted: { type: Number, default: 0 },
        codingScore: { type: Number, default: 0 },
        interviewScore: { type: Number, default: 0 },
        tasksCompleted: { type: Number, default: 0 },
        studyHours: { type: Number, default: 0 }
      }
    ],
    
    // Monthly progress
    monthlyStats: [
      {
        month: { type: Number },
        year: { type: Number },
        questionsCompleted: { type: Number, default: 0 },
        codingScore: { type: Number, default: 0 },
        interviewScore: { type: Number, default: 0 },
        tasksCompleted: { type: Number, default: 0 },
        studyHours: { type: Number, default: 0 },
        improvement: { type: Number, default: 0 } // percentage increase from previous month
      }
    ],
    
    // Topic-wise performance
    topics: {
      type: Map,
      of: {
        questionsAttempted: Number,
        questionsSolved: Number,
        successRate: Number,
        averageScore: Number,
        lastAttempted: Date
      },
      default: {}
    },
    
    // Weak areas
    weakAreas: {
      type: [String],
      default: []
    },
    
    // Strong areas
    strongAreas: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const UserProgress = mongoose.model("UserProgress", UserProgressSchema);
export default UserProgress;
