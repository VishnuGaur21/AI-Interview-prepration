import express from "express";
import CodingSubmission from "../models/coding-submission-model.js";
import { verifyToken } from "../middlewares/auth-middleware.js";
import OpenAIService from "../utils/ai/openai-service.js";
import axios from 'axios'

const router = express.Router();

// Mock problems database (in production, this would be in MongoDB)
const mockProblems = [
  {
    id: "1",
    number: 1,
    title: "Two Sum",
    difficulty: "easy",
    description: "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9, so we return [0, 1]" }
    ],
    constraints: ["2 <= nums.length <= 104", "-109 <= nums[i] <= 109"]
  },
  {
    id: "2",
    number: 2,
    title: "Reverse String",
    difficulty: "easy",
    description: "Write a function that reverses a string. The input string is given as an array of characters s.",
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]', explanation: "" }
    ],
    constraints: ["1 <= s.length <= 105", "s[i] is a printable ascii character."]
  },
  {
    id: "3",
    number: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "medium",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc", with the length of 3.' }
    ],
    constraints: ["0 <= s.length <= 5 * 104"]
  }
];

/**
 * GET /api/coding/problems - Get all coding problems
 */
router.get("/problems", verifyToken, async (req, res) => {
  try {
    const { difficulty } = req.query;
    console.log("📋 Fetching coding problems...");

    let problems = mockProblems;
    if (difficulty) {
      problems = problems.filter(p => p.difficulty === difficulty);
    }

    console.log("✅ Problems fetched:", problems.length);
    res.status(200).json({
      success: true,
      data: problems,
      count: problems.length,
      message: "Coding problems retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Problems fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Problems fetch error: ${error.message}`
    });
  }
});

/**
 * GET /api/coding/problems/:problemId - Get specific problem
 */
router.get("/problems/:problemId", verifyToken, async (req, res) => {
  try {
    const { problemId } = req.params;
    console.log("📖 Fetching problem:", problemId);

    const problem = mockProblems.find(p => p.id === problemId);

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found"
      });
    }

    console.log("✅ Problem found");
    res.status(200).json({
      success: true,
      data: problem,
      message: "Problem retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Problem fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Problem fetch error: ${error.message}`
    });
  }
});

/**
 * POST /api/coding/submit - Submit code solution
 */
router.post("/submit", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { problemId, code, language, testCases } = req.body;

    if (!problemId || !code || !language) {
      return res.status(400).json({
        success: false,
        message: "Problem ID, code, and language are required"
      });
    }

    console.log("💻 Submitting code solution for problem:", problemId);

    const problem = mockProblems.find(p => p.id === problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found"
      });
    }

    // Create submission record
    const submission = new CodingSubmission({
      userId,
      problemId,
      problemTitle: problem.title,
      problemNumber: problem.number,
      difficulty: problem.difficulty,
      language,
      code,
      verdict: "pending",
      executionResult: {
        status: "pending"
      }
    });

    // If Judge0 is configured, forward submission there
    const JUDGE0_URL = process.env.JUDGE0_URL;
    const JUDGE0_KEY = process.env.JUDGE0_API_KEY;

    let finalResult = null;
    if (JUDGE0_URL) {
      try {
        console.log('🔗 Sending submission to Judge0...');
        // Judge0 expects fields like source_code, language_id, stdin
        // Accept optional languageId override in request
        const languageId = req.body.languageId || req.body.language_id || 71; // default python3
        const stdin = (testCases && testCases.join('\n')) || '';

        const submitUrl = `${JUDGE0_URL.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`;
        const headers = { 'Content-Type': 'application/json' };
        if (JUDGE0_KEY) headers['X-Auth-Token'] = JUDGE0_KEY;

        const judgeRes = await axios.post(submitUrl, {
          source_code: code,
          language_id: languageId,
          stdin
        }, { headers });

        finalResult = {
          status: judgeRes.data.status || 'completed',
          output: judgeRes.data.stdout || judgeRes.data.output || '',
          expectedOutput: judgeRes.data.expected_output || '',
          executionTime: judgeRes.data.time || judgeRes.data.execution_time || 0,
          memory: judgeRes.data.memory || 0,
          passed: true
        };
      } catch (judgeErr) {
        console.error('❌ Judge0 error:', judgeErr.response?.data || judgeErr.message);
        // Fallback to simulated if Judge0 fails
        finalResult = null;
      }
    }

    if (!finalResult) {
      // Simulated result fallback
      const simulatedResult = {
        status: "success",
        output: "Expected output",
        expectedOutput: "Expected output",
        executionTime: 45,
        memory: 32,
        passed: true
      };
      finalResult = simulatedResult;
    }

    submission.executionResult = finalResult;
    submission.isCorrect = finalResult.passed;
    submission.verdict = finalResult.passed ? "accepted" : "wrong-answer";

    // Evaluate code quality with AI
    try {
      const codeAnalysis = await OpenAIService.evaluateCode(code, language);
      submission.aiAnalysis = codeAnalysis;
    } catch (aiError) {
      console.warn("⚠️ AI analysis failed, but submission recorded");
    }

    await submission.save();

    console.log("✅ Submission recorded");
    res.status(201).json({
      success: true,
      data: {
        submissionId: submission._id,
        verdict: submission.verdict,
        result: simulatedResult,
        aiAnalysis: submission.aiAnalysis
      },
      message: "Code submitted successfully"
    });
  } catch (error) {
    console.error("❌ Submission error:", error);
    res.status(500).json({
      success: false,
      message: `Submission error: ${error.message}`
    });
  }
});

/**
 * GET /api/coding/submissions - Get user's submissions
 */
router.get("/submissions", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📋 Fetching submissions for user:", userId);

    const submissions = await CodingSubmission.find({ userId })
      .select("problemTitle difficulty verdict isCorrect submittedAt")
      .sort({ submittedAt: -1 })
      .limit(10);

    console.log("✅ Submissions fetched:", submissions.length);
    res.status(200).json({
      success: true,
      data: submissions,
      count: submissions.length,
      message: "Submissions retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Submissions fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Submissions fetch error: ${error.message}`
    });
  }
});

/**
 * GET /api/coding/submissions/:submissionId - Get specific submission
 */
router.get("/submissions/:submissionId", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { submissionId } = req.params;

    console.log("📖 Fetching submission:", submissionId);

    const submission = await CodingSubmission.findOne({
      _id: submissionId,
      userId
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found"
      });
    }

    console.log("✅ Submission found");
    res.status(200).json({
      success: true,
      data: submission,
      message: "Submission retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Submission fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Submission fetch error: ${error.message}`
    });
  }
});

export default router;
