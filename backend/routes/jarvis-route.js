import express from "express";
import { v4 as uuidv4 } from "uuid";
import ChatHistory from "../models/chat-model.js";
import { verifyToken } from "../middlewares/auth-middleware.js";
import OpenAIService from "../utils/ai/openai-service.js";

const router = express.Router();

// Public debug ping for connectivity checks
router.get('/ping', (req, res) => {
  return res.status(200).json({ success: true, message: 'pong', time: new Date().toISOString() });
});

/**
 * POST /api/jarvis/chat - Send message to Jarvis
 */
router.post("/chat", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { message, sessionId, context } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty"
      });
    }

    console.log("💬 Jarvis chat message from user:", userId);

    // Get or create chat session
    let chatSession = null;
    if (sessionId) {
      chatSession = await ChatHistory.findOne({ sessionId, userId });
    }

    if (!chatSession) {
      const newSessionId = uuidv4();
      chatSession = new ChatHistory({
        userId,
        sessionId: newSessionId,
        title: message.substring(0, 50),
        messages: [],
        context: context || {}
      });
    }

    // Add user message to history
    chatSession.messages.push({
      role: "user",
      content: message,
      timestamp: new Date()
    });

    // Get Jarvis response
    const messageHistory = chatSession.messages
      .slice(Math.max(0, chatSession.messages.length - 10)) // Last 10 messages for context
      .map(msg => ({
        role: msg.role,
        content: msg.content
      }));

    const jarvisResponse = await OpenAIService.getJarvisResponse(
      message,
      messageHistory.slice(0, -1), // Exclude the last user message we just added
      { userId, userExperience: context?.yearsExperience || 0 }
    );

    // Add Jarvis response to chat history
    chatSession.messages.push({
      role: "assistant",
      content: jarvisResponse,
      timestamp: new Date()
    });

    chatSession.lastMessageAt = new Date();

    // Save chat session
    await chatSession.save();

    console.log("✅ Jarvis response sent");
    res.status(200).json({
      success: true,
      data: {
        sessionId: chatSession.sessionId,
        response: jarvisResponse,
        messageCount: chatSession.messages.length
      },
      message: "Message processed successfully"
    });
  } catch (error) {
    console.error("❌ Jarvis chat error:", error);
    if (error.code === 'OPENAI_API_KEY_NOT_CONFIGURED' || (error.message && error.message.includes('OPENAI_API_KEY'))) {
      return res.status(503).json({ success: false, message: 'AI service not configured: OPENAI_API_KEY is missing' });
    }
    res.status(500).json({
      success: false,
      message: `Jarvis chat error: ${error.message}`
    });
  }
});

/**
 * GET /api/jarvis/sessions - Get all chat sessions for user
 */
router.get("/sessions", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📋 Fetching chat sessions for user:", userId);

    const sessions = await ChatHistory.find({ userId, isArchived: false })
      .sort({ lastMessageAt: -1 })
      .select("sessionId title lastMessageAt messageCount isPinned");

    console.log("✅ Chat sessions fetched:", sessions.length);
    res.status(200).json({
      success: true,
      data: sessions,
      count: sessions.length,
      message: "Chat sessions retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Sessions fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Sessions fetch error: ${error.message}`
    });
  }
});

/**
 * GET /api/jarvis/sessions/:sessionId - Get specific chat session
 */
router.get("/sessions/:sessionId", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    console.log("📖 Fetching chat session:", sessionId);

    const session = await ChatHistory.findOne({ sessionId, userId });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Chat session not found"
      });
    }

    console.log("✅ Chat session found");
    res.status(200).json({
      success: true,
      data: session,
      message: "Chat session retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Session fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Session fetch error: ${error.message}`
    });
  }
});

/**
 * DELETE /api/jarvis/sessions/:sessionId - Delete chat session
 */
router.delete("/sessions/:sessionId", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    console.log("🗑️ Deleting chat session:", sessionId);

    const result = await ChatHistory.deleteOne({ sessionId, userId });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Chat session not found"
      });
    }

    console.log("✅ Chat session deleted");
    res.status(200).json({
      success: true,
      message: "Chat session deleted successfully"
    });
  } catch (error) {
    console.error("❌ Session delete error:", error);
    res.status(500).json({
      success: false,
      message: `Session delete error: ${error.message}`
    });
  }
});

/**
 * POST /api/jarvis/analyze-answers - Get Jarvis feedback on interview answers
 */
router.post("/analyze-answers", verifyToken, async (req, res) => {
  try {
    const { questions, answers, topic } = req.body;

    if (!questions || !answers || questions.length !== answers.length) {
      return res.status(400).json({
        success: false,
        message: "Questions and answers must match in length"
      });
    }

    console.log("📊 Analyzing interview answers...");

    const analysisPrompt = `You are an expert interview evaluator. Analyze these interview Q&As and provide:
    1. Answer quality score (0-100)
    2. Specific strengths
    3. Areas for improvement
    4. Better answer suggestions
    5. Key points they missed
    
    Format as JSON:
    {
      "overallScore": number,
      "answers": [
        {
          "question": "string",
          "answerScore": number,
          "strengths": [string],
          "improvements": [string],
          "betterAnswer": "string",
          "keyPointsMissed": [string]
        }
      ],
      "topicInsights": "string",
      "recommendations": [string]
    }`;

    const qaPairs = questions.map((q, i) => `Q: ${q}\nA: ${answers[i]}`).join("\n\n");

    const systemMessage = {
      role: "system",
      content: analysisPrompt
    };

    const userMessage = {
      role: "user",
      content: `Topic: ${topic}\n\n${qaPairs}`
    };

    const analysis = await OpenAIService.chatCompletion(
      [systemMessage, userMessage],
      "gpt-3.5-turbo",
      0.3
    );

    const jsonMatch = analysis.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { rawAnalysis: analysis };

    console.log("✅ Answer analysis complete");
    res.status(200).json({
      success: true,
      data: result,
      message: "Answers analyzed successfully"
    });
  } catch (error) {
    console.error("❌ Answer analysis error:", error);
    res.status(500).json({
      success: false,
      message: `Answer analysis error: ${error.message}`
    });
  }
});

export default router;
