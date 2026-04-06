import mongoose from "mongoose";

const DailyTaskSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    date: { type: Date, required: true }, // Date of the task
    
    tasks: [
      {
        id: String,
        type: { type: String, enum: ["coding", "interview", "resume", "learning", "custom"], required: true },
        title: String,
        description: String,
        difficulty: { type: String, enum: ["easy", "medium", "hard"] },
        points: { type: Number, default: 10 },
        completed: { type: Boolean, default: false },
        completedAt: Date,
        content: mongoose.Schema.Types.Mixed // Flexible content based on task type
      }
    ],
    
    // Daily metrics
    tasksCompleted: { type: Number, default: 0 },
    totalTasks: { type: Number, default: 3 },
    pointsEarned: { type: Number, default: 0 },
    streak: { type: Number, default: 0 }, // Consecutive days completed
    
    // AI generated based on user profile
    aiGenerated: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Index for efficient querying
DailyTaskSchema.index({ userId: 1, date: -1 });

const DailyTask = mongoose.model("DailyTask", DailyTaskSchema);
export default DailyTask;
