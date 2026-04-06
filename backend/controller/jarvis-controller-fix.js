// 🎯 SIMPLE prompt function
function buildJarvisPrompt(userMessage, conversationHistory = []) {
  const systemPrompt = `You are Jarvis, interview preparation assistant.

Rules: Respond only in English. Clear words. Spell correctly. No special characters in middle. No repeated letters. No odd capitals. Complete sentences. No corruption.

Help users prepare for interviews.`;

  return `${systemPrompt}\n\nUser: ${userMessage}\n\nJarvis response:`;
}

// 🧹 AGGRESSIVE sanitization
function sanitizeResponse(text) {
  if (!text) return '';
  
  try {
    let sanitized = String(text);
    
    // Remove all control characters and zero-width characters
    sanitized = sanitized
      .replace(/[\uFEFF\u200B-\u200D\uFFFE\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036F]/g, '');
    
    // Remove extreme duplication
    sanitized = sanitized.replace(/(.)\1{2,}/g, '$1');
    
    // Remove special characters that corrupt text
    sanitized = sanitized
      .replace(/[#@$%^&*()_+=\[\]{};:'",<>?`~|\\\/]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Known corruption fixes
    sanitized = sanitized
      .replace(/aarvis/gi, 'Jarvis')
      .replace(/yorr/gi, 'your')
      .replace(/geiini/gi, 'Gemini')
      .replace(/interiie/gi, 'interview');
    
    // Check if still too corrupted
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

// 🌍 Check if response is English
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

// ✅ Use ONLY these functions
export { buildJarvisPrompt, sanitizeResponse, isEnglishResponse };
