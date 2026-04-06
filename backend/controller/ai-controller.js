import { GoogleGenAI } from "@google/genai";
import Question from "../models/question-model.js";
import Session from "../models/session-model.js";
import {
  conceptExplainPrompt,
  questionAnswerPrompt,
} from "../utils/prompts-util.js";

const ai = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

// Helper function to generate fallback responses
const generateFallbackQuestions = (role, experience, topicsToFocus) => {
  // Handle topicsToFocus as either string or array
  let topics = [];
  if (topicsToFocus) {
    if (typeof topicsToFocus === 'string') {
      topics = topicsToFocus.split(',').map(t => t.trim()).filter(t => t);
    } else if (Array.isArray(topicsToFocus)) {
      topics = topicsToFocus;
    }
  }

  const questions = [
    {
      question: `Can you tell me about your experience with ${topics[0] || 'software development'}?`,
      tags: ['experience', role],
      difficulty: 'medium'
    },
    {
      question: `How would you approach solving a complex problem in ${topics[1] || 'your field'}?`,
      tags: ['problem-solving', 'technical'],
      difficulty: 'hard'
    },
    {
      question: `What are the key challenges you've faced in ${role} roles?`,
      tags: ['challenges', 'experience'],
      difficulty: 'medium'
    },
    {
      question: `How do you stay updated with the latest trends in ${topics[0] || 'technology'}?`,
      tags: ['learning', 'growth'],
      difficulty: 'easy'
    },
    {
      question: `Describe a situation where you had to work with a difficult team member.`,
      tags: ['teamwork', 'communication'],
      difficulty: 'medium'
    }
  ];
  return questions;
};

const generateFallbackExplanation = (question) => {
  return `This is a great interview question! When answering "${question}", focus on being specific and providing concrete examples from your experience. Show how you think through problems and demonstrate your expertise. Remember to use the STAR method (Situation, Task, Action, Result) for behavioral questions.`;
};

const generateFallbackFeedback = (question, answer) => {
  return {
    score: 7,
    strengths: [
      'Good structure in your answer',
      'Clear communication',
      'Relevant examples mentioned'
    ],
    improvements: [
      'Could provide more specific details',
      'Consider quantifying your achievements',
      'Add more context about the impact'
    ],
    overall: 'Solid answer with room for more detail. Keep practicing!'
  };
};

// @desc    Generate + SAVE interview questions for a session
// @route   POST /api/ai/generate-questions
// @access  Private
export const generateInterviewQuestions = async (req, res) => {
  try {
    const { sessionId } = req.body;
    console.log('🔍 AI Controller: Generating questions for session:', sessionId);

    if (!sessionId) {
      return res
        .status(400)
        .json({ success: false, message: "sessionId is required" });
    }

    // 1. fetch session → get role, experience, topicsToFocus
    const session = await Session.findById(sessionId);
    if (!session) {
      return res
        .status(404)
        .json({ success: false, message: "Session not found" });
    }

    if (session.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    const { role, experience, topicsToFocus } = session;
    console.log('📋 Session data:', { role, experience, topicsToFocus });

    let questions;

    if (!ai) {
      // Use fallback questions when AI is not configured
      console.log('⚠️ AI not configured, using fallback questions');
      questions = generateFallbackQuestions(role, experience, topicsToFocus);
    } else {
      // Use AI-generated questions
      console.log('🤖 Using AI to generate questions');
      const prompt = questionAnswerPrompt(role, experience, topicsToFocus, 10);
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: prompt,
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const rawText = parts
        .filter((p) => !p.thought) // gemini-2.5-flash includes thinking parts; skip them
        .map((p) => p.text ?? "")
        .join("");

      const cleanedText = rawText
        .replace(/^```json\s*/, "")
        .replace(/^```\s*/, "")
        .replace(/```$/, "")
        .replace(/^json\s*/, "")
        .trim();

      try {
        questions = JSON.parse(cleanedText);
      } catch {
        const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          questions = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("Failed to parse AI response as JSON");
        }
      }

      if (!Array.isArray(questions)) throw new Error("Response is not an array");
    }

    console.log('📝 Generated questions count:', questions.length);

    // Save questions to DB for both AI and fallback cases
    const saved = await Question.insertMany(
      questions.map((q) => ({
        session: sessionId,
        question: q.question,
        answer: q.answer || "",
        note: "",
        isPinned: false,
      })),
    );

    console.log('💾 Questions saved to DB:', saved.length);

    // Attach IDs to session
    session.questions.push(...saved.map((q) => q._id));
    await session.save();
    console.log('✅ Session updated with question IDs');

    res.status(201).json({ 
      success: true, 
      data: saved,
      message: "Questions generated successfully"
    });
  } catch (error) {
    console.error("❌ Error generating questions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate questions",
      error: error.message,
    });
  }
};

// @desc    Generate explanation for an interview question
// @route   POST /api/ai/generate-explanation
// @access  Private
export const generateConceptExplanation = async (req, res) => {
  try {
    const { question, context } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    let explanation;

    if (!ai) {
      // Use fallback explanation when AI is not configured
      console.log("Using fallback explanation (AI not configured)");
      explanation = {
        title: "Interview Question Analysis",
        explanation: generateFallbackExplanation(question)
      };
    } else {
      const prompt = conceptExplainPrompt(question);

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-lite",
        contents: prompt,
      });

      let rawText = response.text;

      // Clean it: Remove backticks, json markers, and any extra formatting
      const cleanedText = rawText
        .replace(/^```json\s*/, "")
        .replace(/^```\s*/, "")
        .replace(/```$/, "")
        .replace(/^json\s*/, "")
        .trim();

      // Parse the cleaned JSON
      try {
        explanation = JSON.parse(cleanedText);
      } catch (parseError) {
        // If parsing fails, try to extract JSON object from text
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          explanation = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("Failed to parse AI response as JSON");
        }
      }
    }

    // Validate response structure
    if (!explanation.title || !explanation.explanation) {
      throw new Error(
        "Response missing required fields: title and explanation",
      );
    }

    res.status(200).json({
      success: true,
      data: explanation,
    });
  } catch (error) {
    console.error("❌ Error generating explanation:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate explanation",
      error: error.message,
    });
  }
};

// @desc    Generate feedback for an interview answer
// @route   POST /api/ai/generate-feedback
// @access  Private
export const generateFeedback = async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: "Question and answer are required",
      });
    }

    let feedback;

    if (!ai) {
      // Use fallback feedback when AI is not configured
      feedback = generateFallbackFeedback(question, answer);
    } else {
      // TODO: Implement AI-generated feedback when API key is available
      feedback = generateFallbackFeedback(question, answer);
    }

    res.status(200).json({
      success: true,
      data: { feedback },
    });
  } catch (error) {
    console.error("❌ Error generating feedback:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate feedback",
      error: error.message,
    });
  }
};
