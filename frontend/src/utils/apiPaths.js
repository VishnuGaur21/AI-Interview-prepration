// ✅ Safe base URL setup: prefer VITE_API_URL (root), fall back to VITE_API_BASE_URL
const API_ROOT = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}`
  : import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}`
  : (typeof window !== 'undefined' && window.location ? window.location.origin : 'http://localhost:9001');

const BASE_URL = `${API_ROOT.replace(/\/$/, '')}/api`;
console.log('📡 API_BASE_URL resolved to', BASE_URL);

// 📡 API endpoints
export const API_PATHS = {
  AUTH: {
    LOGIN: `${BASE_URL}/auth/login`,
    SIGNUP: `${BASE_URL}/auth/signup`,
  },

  DASHBOARD: {
    GET_DATA: `${BASE_URL}/dashboard`,
    GET_WEEKLY: `${BASE_URL}/dashboard/weekly`,
    GET_MONTHLY: `${BASE_URL}/dashboard/monthly`,
    UPDATE_PROFILE: `${BASE_URL}/dashboard/profile`,
  },

  JARVIS: {
    CHAT: `${BASE_URL}/jarvis/chat`,
    GET_SESSIONS: `${BASE_URL}/jarvis/sessions`,
    GET_SESSION: (sessionId) => `${BASE_URL}/jarvis/sessions/${sessionId}`,
    DELETE_SESSION: (sessionId) => `${BASE_URL}/jarvis/sessions/${sessionId}`,
    ANALYZE_ANSWERS: `${BASE_URL}/jarvis/analyze-answers`,
  },

  RESUME: {
    ANALYZE: `${BASE_URL}/resume/analyze`,
    UPLOAD: `${BASE_URL}/resume/upload`,
    MATCH: `${BASE_URL}/resume/match`,
    LIST: `${BASE_URL}/resume/list`,
    GET: (resumeId) => `${BASE_URL}/resume/${resumeId}`,
    DELETE: (resumeId) => `${BASE_URL}/resume/${resumeId}`,
  },

  CODING: {
    GET_PROBLEMS: `${BASE_URL}/coding/problems`,
    GET_PROBLEM: (problemId) => `${BASE_URL}/coding/problems/${problemId}`,
    SUBMIT: `${BASE_URL}/coding/submit`,
    GET_SUBMISSIONS: `${BASE_URL}/coding/submissions`,
    GET_SUBMISSION: (submissionId) => `${BASE_URL}/coding/submissions/${submissionId}`,
  },

  LEADERBOARD: {
    GET_GLOBAL: `${BASE_URL}/leaderboard`,
    GET_USER: (userId) => `${BASE_URL}/leaderboard/user/${userId}`,
    GET_WEEKLY: `${BASE_URL}/leaderboard/weekly/ranking`,
    GET_MONTHLY: `${BASE_URL}/leaderboard/monthly/ranking`,
    GET_TRENDING: `${BASE_URL}/leaderboard/trending`,
  },

  SESSIONS: {
    CREATE: `${BASE_URL}/sessions/create`,
    GET_ALL: `${BASE_URL}/sessions/my-sessions`,
    GET_ONE: (id) => `${BASE_URL}/sessions/${id}`,
    UPDATE: (id) => `${BASE_URL}/sessions/${id}`,
  },

  AI: {
    GENERATE_QUESTIONS: `${BASE_URL}/ai/generate-questions`,
    GENERATE_EXPLANATION: `${BASE_URL}/ai/generate-explanation`,
    GENERATE_FEEDBACK: `${BASE_URL}/ai/generate-feedback`,
    JARVIS_CHAT: `${BASE_URL}/ai/jarvis-chat`,
  },
};

export default BASE_URL;
