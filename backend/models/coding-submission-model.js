import mongoose from "mongoose";

const CodingSubmissionSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    problemId: { type: String, required: true },
    problemTitle: { type: String, required: true },
    problemNumber: { type: Number, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    
    // Code submission
    language: { 
      type: String, 
      enum: ["python", "javascript", "java", "cpp", "csharp", "go", "rust"],
      required: true 
    },
    code: { type: String, required: true },
    
    // Execution results
    executionResult: {
      status: { type: String, enum: ["pending", "success", "timeout", "error", "runtime-error"], default: "pending" },
      output: String,
      expectedOutput: String,
      errorMessage: String,
      executionTime: Number, // milliseconds
      memory: Number, // MB
      judgeCode: Number // Judge0 API status code
    },
    
    // Test cases
    testResults: [
      {
        testNumber: Number,
        passed: Boolean,
        input: String,
        expectedOutput: String,
        actualOutput: String,
        runtime: Number,
        memory: Number
      }
    ],
    
    // Performance metrics
    metrics: {
      timeComplexity: String,
      spaceComplexity: String,
      passedTests: Number,
      totalTests: Number,
      successRate: Number // percentage
    },
    
    // AI Analysis
    aiAnalysis: {
      codeQuality: { type: Number, min: 0, max: 100 },
      efficiency: { type: Number, min: 0, max: 100 },
      readability: { type: Number, min: 0, max: 100 },
      suggestions: [String],
      improvements: [String],
      bestPractices: [String]
    },
    
    submittedAt: { type: Date, default: Date.now },
    verdict: { type: String, enum: ["accepted", "wrong-answer", "time-limit", "memory-limit", "compilation-error"], default: "" },
    isCorrect: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Index for faster queries
CodingSubmissionSchema.index({ userId: 1, submittedAt: -1 });
CodingSubmissionSchema.index({ problemId: 1 });

const CodingSubmission = mongoose.model("CodingSubmission", CodingSubmissionSchema);
export default CodingSubmission;
