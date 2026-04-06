import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "docx", "txt", "doc"], required: true },
    extractedText: { type: String, default: "" },
    
    // AI Analysis Results
    analysis: {
      atsScore: { type: Number, min: 0, max: 100, default: 0 },
      grammarIssues: [
        {
          issue: String,
          suggestion: String,
          severity: { type: String, enum: ["low", "medium", "high"] }
        }
      ],
      missingKeywords: [String],
      suggestedImprovements: [String],
      skills: [String],
      experience: [String],
      education: [String],
      overallScore: { type: Number, min: 0, max: 100, default: 0 },
      aiAnalysis: { type: String, default: "" } // Detailed AI analysis
    },
    
    // Job Matching
    jobMatches: [
      {
        jobId: mongoose.Schema.Types.ObjectId,
        matchPercentage: Number,
        missingKeywords: [String],
        matchedKeywords: [String],
        suggestions: [String]
      }
    ],
    
    isPrimary: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", ResumeSchema);
export default Resume;
