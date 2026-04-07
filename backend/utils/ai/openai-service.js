import axios from "axios";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = "https://api.openai.com/v1";
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

if (!OPENAI_API_KEY) {
  console.warn("⚠️ OPENAI_API_KEY not set in environment variables (OpenAI disabled)");
}
if (!OLLAMA_URL) {
  console.warn("⚠️ OLLAMA_URL not set — will attempt http://localhost:11434");
}

class OpenAIService {
  /**
   * Chat completion with GPT
   */
  static async chatCompletion(messages, model = "gpt-3.5-turbo", temperature = 0.7) {
    try {
      console.log("🤖 chatCompletion: attempting Ollama (preferred) then OpenAI");

      // Build a textual prompt from messages
      const promptParts = [];
      for (const m of messages) {
        if (m.role === 'system') promptParts.push(`System: ${m.content}`);
        else if (m.role === 'assistant') promptParts.push(`Assistant: ${m.content}`);
        else promptParts.push(`User: ${m.content}`);
      }
      const prompt = promptParts.join('\n');

      // Try Ollama local server first with retries
      const ollamaEndpoint = `${OLLAMA_URL.replace(/\/$/, '')}/api/generate`;
      const maxAttempts = 3; // initial try + 2 retries
      let lastErr = null;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          console.log(`🔁 Ollama attempt ${attempt} -> ${ollamaEndpoint}`);
          const resp = await axios.post(ollamaEndpoint, {
            model: model === 'gpt-3.5-turbo' ? 'llama3' : model,
            prompt,
            stream: false
          }, { timeout: 20000 });

          const data = resp.data || {};
          let text = '';
          if (data?.choices && data.choices[0]) {
            const ch = data.choices[0];
            if (typeof ch === 'string') text = ch;
            else if (ch?.text) text = ch.text;
            else if (ch?.message?.content) text = ch.message.content;
          }
          if (!text && data?.results && data.results[0]) {
            const r = data.results[0];
            if (r?.text) text = r.text;
            else if (r?.content && Array.isArray(r.content)) {
              text = r.content.map(c => c.text || c).join('');
            }
          }
          if (!text && typeof data === 'string') text = data;

          if (text) {
            console.log('✅ Ollama response received');
            return text;
          }
        } catch (err) {
          lastErr = err;
          console.warn(`⚠️ Ollama attempt ${attempt} failed:`, err.message || err);
          // small backoff before retrying
          if (attempt < maxAttempts) await new Promise(r => setTimeout(r, 500 * attempt));
        }
      }

      // If Ollama unavailable, fall back to OpenAI if API key present
      if (OPENAI_API_KEY) {
        try {
          console.log('🔁 Falling back to OpenAI API');
          const response = await axios.post(`${OPENAI_BASE_URL}/chat/completions`, {
            model,
            messages,
            temperature,
            max_tokens: 2000,
          }, {
            headers: {
              "Authorization": `Bearer ${OPENAI_API_KEY}`,
              "Content-Type": "application/json",
            }
          });
          console.log("✅ OpenAI response received");
          return response.data.choices[0].message.content;
        } catch (err) {
          console.warn('⚠️ OpenAI fallback failed:', err.message || err);
          lastErr = err;
        }
      }

      // Final fallback: return helpful static response so UI never breaks
      console.warn('⚠️ No Ollama or OpenAI available — returning static fallback response');

      // Detect whether the prompt explicitly asked for a JSON-formatted response.
      const joinedMessages = Array.isArray(messages) ? messages.map(m => m.content || '').join('\n') : '';
      const promptLower = prompt.toLowerCase();
      const wantsJson = /format your response as json/i.test(joinedMessages) || /format your response as json/i.test(promptLower) || /format your response as json/i.test(messages[0]?.content || '');

      const genericTips = `AI is starting... please try again in a moment.\n\nMeanwhile, here are some quick interview tips and starter questions:\n1) Tell me about yourself (focus on concise career narrative)\n2) What are your strengths and a related example?\n3) Describe a technical project you built and the challenges you overcame.\n\nQuick tips:\n- Use STAR (Situation, Task, Action, Result) for behavioral answers.\n- Quantify achievements where possible (numbers, impact).\n- Tailor keywords to the job description for ATS.\n\nIf you'd like, try again in a few moments — Jarvis will provide a fuller answer when the AI service is available.`;

      if (wantsJson) {
        // Try to produce a minimal, well-formed JSON string matching common JSON request shapes.
        // Heuristics: resume analysis, question generation, or a generic JSON wrapper.
        const userContent = (messages.find(m => m.role === 'user') || {}).content || '';

        // Resume-style analysis detection
        if (/atsscore|grammarIssues|missingKeywords|skills|experience/i.test(joinedMessages)) {
          const text = userContent || '';
          const words = text.split(/\s+/).filter(Boolean);
          const length = words.length;
          const keywords = ['javascript','react','node','python','java','sql','aws','docker','tensorflow','git','mongodb'];
          const found = [];
          for (const kw of keywords) if (text.toLowerCase().includes(kw)) found.push(kw);
          const atsScore = Math.min(95, Math.round(Math.max(30, Math.min(90, (found.length * 8) + (Math.min(100, length / 10)) ))));
          const analysis = {
            atsScore,
            grammarIssues: [],
            missingKeywords: keywords.filter(k => !found.includes(k)).slice(0, 10),
            suggestedImprovements: [
              'Add more measurable achievements with numbers',
              'Use consistent formatting and section headings',
              'Include relevant keywords for your target role'
            ],
            skills: found,
            experience: [],
            education: [],
            summary: `Heuristic analysis: Found ${found.length} relevant keywords. Resume length ${length} words.`
          };
          return JSON.stringify(analysis);
        }

        // Question-generation detection
        if (/questions"|generate .* questions|questions for/i.test(joinedMessages)) {
          const q = {
            questions: [
              { id: 'q1', question: 'Tell me about a challenging project you worked on.', topic: 'general', difficulty: 'medium', hints: ['Focus on impact'], expectedAnswer: 'High-level overview with technical details and impact', timeLimit: 5 }
            ]
          };
          return JSON.stringify(q);
        }

        // Generic JSON wrapper fallback
        return JSON.stringify({ fallback: true, message: genericTips });
      }

      // Non-JSON fallback (keeps backwards-compatible free-text behavior for chat)
      return genericTips;
    } catch (error) {
      console.error("❌ chatCompletion error:", error.response?.data || error.message || error);
      throw new Error(`AI service error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Analyze resume with AI
   */
  static async analyzeResume(resumeText) {
    const systemPrompt = `You are an expert HR consultant and resume analyzer. 
    Analyze the provided resume and give:
    1. ATS Score (0-100)
    2. Grammar and formatting issues
    3. Missing important keywords for tech roles
    4. Suggestions for improvement
    5. Extracted key information (skills, experience, education)
    
    Format your response as JSON with these exact keys:
    {
      "atsScore": number,
      "grammarIssues": [{"issue": string, "suggestion": string, "severity": "low|medium|high"}],
      "missingKeywords": [string],
      "suggestedImprovements": [string],
      "skills": [string],
      "experience": [string],
      "education": [string],
      "summary": "string with overall analysis"
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Please analyze this resume:\n\n${resumeText}`
      }
    ];

    try {
      console.log("📄 Analyzing resume with AI...");

      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.3);

      // If chatCompletion threw due to Ollama offline, it will bubble up and be handled by caller

      // Try to extract JSON from response
      const jsonMatch = (typeof response === 'string') ? response.match(/\{[\s\S]*\}/) : null;
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        console.log("✅ Resume analysis complete (AI)");
        return analysis;
      }

      // If AI returned non-JSON (e.g., offline fallback string), fall back to a lightweight heuristic analysis
      console.warn('⚠️ AI returned non-JSON; using heuristic fallback analysis');
      const text = resumeText || ''
      const words = text.split(/\s+/).filter(Boolean)
      const length = words.length
      const keywords = ['javascript','react','node','python','java','sql','aws','docker','tensorflow','git','mongodb']
      const found = []
      for (const kw of keywords) {
        if (text.toLowerCase().includes(kw)) found.push(kw)
      }
      const atsScore = Math.min(95, Math.round(Math.max(30, Math.min(90, (found.length * 8) + (Math.min(100, length / 10)) ) ) ) )
      const analysis = {
        atsScore,
        grammarIssues: [],
        missingKeywords: keywords.filter(k => !found.includes(k)).slice(0, 10),
        suggestedImprovements: [
          'Add more measurable achievements with numbers',
          'Use consistent formatting and section headings',
          'Include relevant keywords for your target role'
        ],
        skills: found,
        experience: [],
        education: [],
        summary: `Heuristic analysis: Found ${found.length} relevant keywords. Resume length ${length} words.`
      }
      return analysis
    } catch (error) {
      console.error("❌ Resume analysis error:", error.message || error);
      throw error;
    }
  }

  /**
   * Match resume with job description
   */
  static async matchResumeWithJD(resumeText, jobDescription) {
    const systemPrompt = `You are an expert recruiter and job matcher.
    Compare the resume with the job description and provide:
    1. Match percentage (0-100)
    2. Matched keywords
    3. Missing keywords (critical for this role)
    4. Specific suggestions to improve match
    
    Format as JSON:
    {
      "matchPercentage": number,
      "matchedKeywords": [string],
      "missingKeywords": [string],
      "suggestions": [string],
      "verdict": "string explaining the match"
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Resume:\n${resumeText}\n\n\nJob Description:\n${jobDescription}`
      }
    ];

    try {
      console.log("🔍 Matching resume with job description...");
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.3);
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from AI response");
      }
      
      const match = JSON.parse(jsonMatch[0]);
      console.log("✅ Job matching complete");
      return match;
    } catch (error) {
      console.error("❌ Job matching error:", error.message);
      throw error;
    }
  }

  /**
   * Generate interview questions for a topic
   */
  static async generateInterviewQuestions(topic, difficulty = "intermediate", count = 5) {
    const systemPrompt = `You are an expert interviewer. Generate real interview questions for a job candidate.
    Format your response as JSON:
    {
      "questions": [
        {
          "id": "q1",
          "question": "string",
          "topic": "string",
          "difficulty": "easy|medium|hard",
          "hints": ["string"],
          "expectedAnswer": "string overview",
          "timeLimit": number (in minutes)
        }
      ]
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Generate ${count} ${difficulty} level interview questions about ${topic}`
      }
    ];

    try {
      console.log(`❓ Generating ${count} ${difficulty} questions for: ${topic}`);
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.8);
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from AI response");
      }
      
      const questions = JSON.parse(jsonMatch[0]);
      console.log("✅ Questions generated");
      return questions;
    } catch (error) {
      console.error("❌ Question generation error:", error.message);
      throw error;
    }
  }

  /**
   * Generate coding problems
   */
  static async generateCodingProblem(topic, difficulty = "medium") {
    const systemPrompt = `You are an expert coding interviewer. Generate a LeetCode-style coding problem.
    Format as JSON:
    {
      "id": "problem_id",
      "title": "string",
      "description": "detailed description",
      "difficulty": "easy|medium|hard",
      "examples": [
        {
          "input": "string",
          "output": "string",
          "explanation": "string"
        }
      ],
      "constraints": ["string"],
      "hint": "string",
      "timeComplexity": "optimal",
      "spaceComplexity": "optimal"
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Generate a ${difficulty} level coding problem on the topic of ${topic}`
      }
    ];

    try {
      console.log(`💻 Generating ${difficulty} coding problem for: ${topic}`);
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.7);
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from AI response");
      }
      
      const problem = JSON.parse(jsonMatch[0]);
      console.log("✅ Coding problem generated");
      return problem;
    } catch (error) {
      console.error("❌ Problem generation error:", error.message);
      throw error;
    }
  }

  /**
   * Evaluate code quality
   */
  static async evaluateCode(code, language) {
    const systemPrompt = `You are an expert code reviewer. Analyze the code for:
    1. Code quality (0-100)
    2. Efficiency (0-100)
    3. Readability (0-100)
    4. Specific suggestions
    5. Best practices
    
    Format as JSON:
    {
      "codeQuality": number,
      "efficiency": number,
      "readability": number,
      "suggestions": [string],
      "improvements": [string],
      "bestPractices": [string],
      "summary": "string"
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Review this ${language} code:\n\n${code}`
      }
    ];

    try {
      console.log("🔍 Evaluating code quality...");
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.3);
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from AI response");
      }
      
      const evaluation = JSON.parse(jsonMatch[0]);
      console.log("✅ Code evaluation complete");
      return evaluation;
    } catch (error) {
      console.error("❌ Code evaluation error:", error.message);
      throw error;
    }
  }

  /**
   * Create AI study plan
   */
  static async createStudyPlan(userProfile, duration = 30) {
    const systemPrompt = `You are an expert career coach. Create a personalized study plan.
    Format as JSON:
    {
      "title": "string",
      "duration": number (days),
      "phases": [
        {
          "phase": number,
          "name": "string",
          "duration": number,
          "focus": [string],
          "dailyTasks": [string],
          "resources": [string]
        }
      ],
      "tips": [string],
      "milestones": [string]
    }`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: `Create a ${duration}-day study plan for someone with profile: ${JSON.stringify(userProfile)}`
      }
    ];

    try {
      console.log("📋 Creating personalized study plan...");
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.8);
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from AI response");
      }
      
      const plan = JSON.parse(jsonMatch[0]);
      console.log("✅ Study plan created");
      return plan;
    } catch (error) {
      console.error("❌ Study plan creation error:", error.message);
      throw error;
    }
  }

  /**
   * Get Jarvis AI response (general chat)
   */
  static async getJarvisResponse(userMessage, conversationHistory = [], userContext = {}) {
    const systemPrompt = `You are JARVIS, an intelligent AI interview preparation assistant. 
    Your role is to:
    - Help users prepare for tech interviews
    - Provide coding problem explanations
    - Suggest study plans and improvements
    - Give constructive feedback
    - Answer questions about interview preparation
    
    Be friendly, encouraging, and specific. Use data from user context when available.
    If the user asks about their progress: ${JSON.stringify(userContext)}`;

    const messages = [
      {
        role: "system",
        content: systemPrompt
      },
      ...conversationHistory,
      {
        role: "user",
        content: userMessage
      }
    ];

    try {
      console.log("🤖 Jarvis responding...");
      const response = await this.chatCompletion(messages, "gpt-3.5-turbo", 0.7);
      console.log("✅ Jarvis response ready");
      return response;
    } catch (error) {
      console.error("❌ Jarvis response error:", error.message);
      throw error;
    }
  }
}

export default OpenAIService;
