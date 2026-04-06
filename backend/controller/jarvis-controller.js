import { GoogleGenAI } from "@google/genai";
import { generateJarvisResponse } from "../utils/jarvis-util.js";

const ai = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

// Jarvis Chat Handler
export const jarvisChat = async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message',
      });
    }

    const userMessage = message.trim();
    let jarvisResponse = '';

    // Validation function
    const isResponseClean = (text) => {
      if (!text) return false;
      const invalidChars = text.match(/[^a-zA-Z0-9\s.:,!?'"\-()]/g) || [];
      const invalidRatio = invalidChars.length / text.length;
      return invalidRatio < 0.05;
    };

    // Try using AI API
    if (ai) {
      try {
        const prompt = buildJarvisPrompt(userMessage, conversationHistory);
        
        const response = await ai.generateContent({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 1500,
            temperature: 0.01,
            topP: 0.1,
            topK: 5,
            candidateCount: 1,
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_UNSPECIFIED',
              threshold: 'BLOCK_NONE',
            },
          ],
        });
        
        if (response && response.candidates && response.candidates.length > 0) {
          let textContent = response.candidates[0].content?.parts[0]?.text;
          if (textContent) {
            textContent = sanitizeResponse(textContent);
            
            if (!textContent || textContent.trim().length === 0) {
              console.warn('Response too corrupted after sanitization');
              jarvisResponse = generateContextAwareResponse(userMessage, conversationHistory);
            } else if (!isResponseClean(textContent)) {
              console.warn('Response failed cleanliness check');
              jarvisResponse = generateContextAwareResponse(userMessage, conversationHistory);
            } else if (isEnglishResponse(textContent)) {
              jarvisResponse = textContent;
            } else {
              console.warn('Non-English response detected');
              jarvisResponse = generateContextAwareResponse(userMessage, conversationHistory);
            }
          }
        }
      } catch (error) {
        console.error('AI API Error:', error.message);
      }
    }

    // Use fallback if API failed
    if (!jarvisResponse) {
      jarvisResponse = generateContextAwareResponse(userMessage, conversationHistory);
    }

    // Final sanitization
    jarvisResponse = sanitizeResponse(jarvisResponse);

    // Quality check
    if (!jarvisResponse || jarvisResponse.trim().length < 10) {
      jarvisResponse = 'Great question! I am Jarvis, your AI interview assistant. I help with interview preparation, behavioral questions, technical concepts, and career advice. What would you like help with today?';
    }

    return res.status(200).json({
      success: true,
      data: {
        message: jarvisResponse,
        timestamp: new Date(),
        model: ai ? 'gemini-advanced' : 'fallback-intelligent',
        conversationLength: conversationHistory?.length || 0,
      },
    });
  } catch (error) {
    console.error('Jarvis Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error processing your message',
      error: error.message,
    });
  }
};

// Smart fallback responses
function generateContextAwareResponse(userMessage, conversationHistory = []) {
  const message = userMessage.toLowerCase();
  
  if (/tell me about yourself|introduce yourself/.test(message)) {
    return 'Great question! Here is how to answer Tell me about yourself: Start with your background, explain your current role and achievements, then share why you are interested in this position. Keep it to 2-3 minutes. Use specific numbers and examples.';
  }
  
  if (/behavioral|weakness|strength|conflict/.test(message)) {
    return 'For behavioral questions, use the STAR method: Situation, Task, Action, Result. Be specific, use real examples from your work, show what YOU did personally, and explain what you learned. Practice your answers beforehand.';
  }
  
  if (/technical|code|algorithm|system design/.test(message)) {
    return 'For technical questions, explain your approach clearly. Break down the problem, think out loud, discuss tradeoffs, and write clean code. Ask clarifying questions first. Show your problem-solving process.';
  }
  
  if (/interview|preparation|tips/.test(message)) {
    return 'Here are key interview tips: Research the company before the interview. Practice answering common questions. Prepare questions to ask the interviewer. Dress professionally. Arrive early. Be confident and enthusiastic. Follow up with a thank you message after.';
  }
  
  return 'I am Jarvis, your interview preparation assistant. I can help you with behavioral questions, technical questions, interview tips, resume advice, and career guidance. What specific area would you like to focus on?';
}

// Sanitize response
function sanitizeResponse(text) {
  if (!text) return '';
  
  try {
    let sanitized = String(text);
    
    sanitized = sanitized
      .replace(/[\uFEFF\u200B-\u200D\uFFFE\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036F]/g, '');
    
    sanitized = sanitized.replace(/(.)\1{2,}/g, '$1');
    
    sanitized = sanitized
      .replace(/[#@$%^&*()_+=\[\]{};:'",<>?`~|\\\/]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    sanitized = sanitized
      .replace(/aarvis/gi, 'Jarvis')
      .replace(/yorr/gi, 'your')
      .replace(/geiini/gi, 'Gemini')
      .replace(/interiie/gi, 'interview');
    
    const invalidChars = sanitized.match(/[^a-zA-Z0-9\s.:,!?'"\-()]/g) || [];
    const invalidRatio = invalidChars.length / sanitized.length;
    if (invalidRatio > 0.10) {
      return '';
    }
    
    return sanitized.trim();
  } catch (error) {
    return '';
  }
}

// Check if English
function isEnglishResponse(text) {
  if (!text) return false;
  
  const cjkPattern = /[\u4E00-\u9FFF\u3040-\u309F\uAC00-\uD7AF]/g;
  const rtlPattern = /[\u0600-\u06FF\u0590-\u05FF]/g;
  const cyrillicPattern = /[\u0400-\u04FF]/g;
  
  const cjkMatches = text.match(cjkPattern) || [];
  const rtlMatches = text.match(rtlPattern) || [];
  const cyrillicMatches = text.match(cyrillicPattern) || [];
  
  const totalNonEnglish = cjkMatches.length + rtlMatches.length + cyrillicMatches.length;
  const nonEnglishRatio = totalNonEnglish / text.length;
  
  return nonEnglishRatio < 0.1;
}

// Build prompt
function buildJarvisPrompt(userMessage, conversationHistory = []) {
  const conversationContext = conversationHistory
    .map((msg) => `${msg.sender === 'user' ? 'User' : 'Jarvis'}: ${msg.text}`)
    .slice(-5)
    .join('\n');

  const systemPrompt = `You are Jarvis, interview preparation assistant.

RULES:
1. Respond ONLY in English
2. Use clear, simple words
3. Spell every word correctly
4. Write complete sentences
5. No special characters in middle of words
6. No repeated letters
7. No odd uppercase letters
8. No broken or corrupted text

Help with interviews.`;

  return `${systemPrompt}\n\nContext:\n${conversationContext}\n\nUser: ${userMessage}\n\nJarvis response in clean English:`;
}

export default {
  jarvisChat,
};
