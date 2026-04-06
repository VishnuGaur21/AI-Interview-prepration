import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    
    // Profile
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    yearsExperience: { type: Number, default: 0 },
    
    // Interview preferences
    interviewPreferences: {
      preferredLanguage: { type: String, enum: ["python", "javascript", "java", "cpp", "csharp"], default: "python" },
      roles: [{ type: String }], // e.g., ["Frontend", "Backend", "Full Stack"]
      companies: [{ type: String }], // Target companies
      difficultySetting: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "intermediate" }
    },
    
    // GitHub Integration
    github: {
      username: { type: String, default: "" },
      profileUrl: { type: String, default: "" },
      repos: { type: Number, default: 0 },
      followers: { type: Number, default: 0 },
      contributions: { type: Number, default: 0 },
      languages: [String]
    },
    
    // Subscription
    subscription: {
      plan: { type: String, enum: ["free", "pro", "premium"], default: "free" },
      startDate: { type: Date, default: Date.now },
      endDate: { type: Date, default: null },
      isActive: { type: Boolean, default: true }
    },
    
    // Statistics
    totalInterviews: { type: Number, default: 0 },
    totalCodingProblems: { type: Number, default: 0 },
    totalResumes: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    
    // Learning Progress
    learningPath: {
      currentPath: { type: String, default: "" }, // e.g., "FAANG Interview Prep"
      progress: { type: Number, default: 0 },
      startedAt: { type: Date, default: null }
    },
    
    // Preferences
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      dailyReminders: { type: Boolean, default: true },
      darkMode: { type: Boolean, default: true },
      language: { type: String, default: "en" }
    },
    
    // Activity
    lastLogin: { type: Date, default: null },
    lastActivity: { type: Date, default: null },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true },
);

const User = mongoose.model("User", UserSchema);

export default User;
