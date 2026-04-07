# 📚 JARVIS Platform - Complete API Documentation

Comprehensive reference for all API endpoints with examples, responses, and error codes.

---

## 🔐 **AUTHENTICATION APIs**

### **1. User Signup**

**POST** `/api/auth/signup`

**Description:** Create a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email already exists",
  "code": "EMAIL_EXISTS"
}
```

**Validation Rules:**
- Email must be valid format and unique
- Password minimum 8 characters
- Requires at least 1 uppercase, 1 lowercase, 1 number, 1 special character

**Status Codes:**
- `201` - Account created successfully
- `400` - Validation failed
- `500` - Server error

---

### **2. User Login**

**POST** `/api/auth/login`

**Description:** Authenticate user and get JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "averageScore": 75,
    "totalInterviews": 5
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "code": "INVALID_CREDENTIALS"
}
```

**Status Codes:**
- `200` - Login successful
- `400` - Missing fields
- `401` - Invalid credentials
- `404` - User not found

---

## 🤖 **JARVIS CHAT APIs**

### **3. Send Chat Message**

**POST** `/api/jarvis/chat`

**Auth:** Required ✅ (Bearer token required)

**Description:** Send message to Jarvis AI and get response

**Request Body:**
```json
{
  "message": "How do I prepare for a coding interview?",
  "sessionId": "session-123" // optional, creates new if not provided
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-string-12345",
    "title": "Interview Preparation Discussion",
    "messages": [
      {
        "role": "user",
        "content": "How do I prepare for a coding interview?",
        "timestamp": "2024-01-15T10:30:00Z"
      },
      {
        "role": "assistant",
        "content": "Great question! Here are key areas to focus on:\n1. Data Structures...",
        "timestamp": "2024-01-15T10:31:00Z"
      }
    ],
    "lastMessageAt": "2024-01-15T10:31:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Message cannot be empty",
  "code": "EMPTY_MESSAGE"
}
```

**Request Validation:**
- Message required and non-empty
- Message maximum 2000 characters
- SessionId must be valid UUID if provided

**Status Codes:**
- `200` - Message sent successfully
- `400` - Validation error
- `401` - Unauthorized
- `500` - OpenAI API error

---

### **4. Get All Chat Sessions**

**GET** `/api/jarvis/sessions`

**Auth:** Required ✅

**Query Parameters:**
- `limit` (optional): Default 20, Max 100
- `page` (optional): Default 1
- `archived` (optional): Boolean, default false

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "sessionId": "uuid-1",
        "title": "Interview Preparation",
        "messageCount": 15,
        "lastMessageAt": "2024-01-15T10:31:00Z",
        "isPinned": true
      },
      {
        "sessionId": "uuid-2",
        "title": "Data Structures Discussion",
        "messageCount": 8,
        "lastMessageAt": "2024-01-14T15:20:00Z",
        "isPinned": false
      }
    ],
    "total": 2,
    "page": 1,
    "limit": 20
  }
}
```

**Status Codes:**
- `200` - Sessions retrieved
- `401` - Unauthorized

---

### **5. Get Specific Session**

**GET** `/api/jarvis/sessions/:sessionId`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-123",
    "title": "Interview Preparation",
    "messages": [
      {
        "role": "user",
        "content": "What is dynamic programming?",
        "timestamp": "2024-01-15T10:00:00Z"
      },
      {
        "role": "assistant",
        "content": "Dynamic programming is an optimization technique...",
        "timestamp": "2024-01-15T10:01:00Z"
      }
    ],
    "context": {
      "topic": "algorithms",
      "difficulty": "intermediate"
    }
  }
}
```

**Status Codes:**
- `200` - Session retrieved
- `401` - Unauthorized
- `404` - Session not found

---

### **6. Delete Chat Session**

**DELETE** `/api/jarvis/sessions/:sessionId`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "message": "Session deleted successfully"
}
```

**Status Codes:**
- `200` - Session deleted
- `401` - Unauthorized
- `404` - Session not found

---

### **7. Analyze Interview Answers**

**POST** `/api/jarvis/analyze-answers`

**Auth:** Required ✅

**Description:** Get AI evaluation of interview answers

**Request Body:**
```json
{
  "answers": [
    {
      "question": "What is a linked list?",
      "answer": "A linked list is a data structure where each node contains data and a reference to the next node.",
      "topic": "data-structures"
    },
    {
      "question": "How do you reverse a string?",
      "answer": "You can use slicing in Python or convert to char array and reverse in Java.",
      "topic": "algorithms"
    }
  ],
  "interviewType": "technical"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "analysis": [
      {
        "question": "What is a linked list?",
        "score": 85,
        "feedback": "Good explanation of basic structure. Consider explaining insertion/deletion complexity.",
        "strengths": ["Clear explanation", "Concept understanding"],
        "improvements": ["Add time complexity", "Provide code example"]
      },
      {
        "question": "How do you reverse a string?",
        "score": 78,
        "feedback": "Correct approach for both languages. Time complexity analysis needed.",
        "strengths": ["Multi-language knowledge"],
        "improvements": ["Explain space-time tradeoffs"]
      }
    ],
    "overallScore": 82,
    "topicStrengths": ["data-structures"],
    "topicWeaknesses": ["algorithms"]
  }
}
```

**Status Codes:**
- `200` - Analysis complete
- `400` - Invalid request format
- `401` - Unauthorized

---

## 📄 **RESUME APIs**

### **8. Analyze Resume**

**POST** `/api/resume/analyze`

**Auth:** Required ✅

**Description:** AI-powered resume analysis with ATS scoring

**Request Body:**
```json
{
  "resumeText": "John Doe\nSoftware Engineer\n\nExperience:\nSenior Developer at TechCorp (2021-2023)\n- Built scalable microservices using Node.js\n- Managed MongoDB databases\n- Led team of 3 engineers\n\nSkills:\nPython, JavaScript, React, Node.js, MongoDB, AWS\n\nEducation:\nBS Computer Science, Stanford University (2018)"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "atsScore": 82,
    "overallScore": 78,
    "analysis": {
      "grammarIssues": [
        {
          "issue": "Missing quantifiable metrics",
          "severity": "medium",
          "suggestion": "Add numbers like 'Improved performance by 40%'"
        }
      ],
      "missingKeywords": ["AWS", "Docker", "Kubernetes", "Agile"],
      "extractedSkills": ["Python", "JavaScript", "React", "Node.js", "MongoDB", "AWS"],
      "extractedExperience": [
        {
          "title": "Senior Developer",
          "company": "TechCorp",
          "period": "2021-2023",
          "achievements": ["Built scalable microservices", "Managed databases", "Led team"]
        }
      ],
      "suggestedImprovements": [
        "Add metrics to achievements (e.g., performance improvements, cost savings)",
        "Include more technical keywords (Docker, Kubernetes, CI/CD)",
        "Quantify scale (handled X million transactions)",
        "Add certification information"
      ]
    }
  }
}
```

**Scoring Breakdown:**
- **0-50:** Poor (Major improvements needed)
- **51-70:** Fair (Good foundation, needs improvements)
- **71-85:** Good (Market competitive)
- **86-100:** Excellent (Top tier)

**Status Codes:**
- `200` - Analysis complete
- `400` - Invalid resume text
- `401` - Unauthorized

---

### **9. Match Resume with Job Description**

**POST** `/api/resume/match`

**Auth:** Required ✅

**Description:** Compare resume against job description

**Request Body:**
```json
{
  "resumeText": "John Doe\nExperience with Python, JavaScript, React...",
  "jobDescription": "Senior Software Engineer\nRequired:\n- 5+ years Python/JavaScript\n- React and Node.js experience\n- MongoDB expertise\n- AWS cloud experience\nPreferred:\n- Team lead experience\n- Docker/Kubernetes knowledge"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "matchPercentage": 87,
    "matchStatus": "excellent",
    "analysis": {
      "matchedRequirements": [
        {
          "requirement": "5+ years Python/JavaScript",
          "matched": true,
          "confidence": 0.95,
          "evidence": "Senior Developer with Python and JavaScript listed"
        },
        {
          "requirement": "React and Node.js experience",
          "matched": true,
          "confidence": 0.90,
          "evidence": "Both explicitly mentioned in skills section"
        }
      ],
      "missingRequirements": [
        {
          "requirement": "Docker/Kubernetes knowledge",
          "matched": false,
          "impact": "preferred"
        }
      ],
      "keywordAnalysis": {
        "matched": ["Python", "JavaScript", "React", "Node.js", "MongoDB", "AWS"],
        "missing": ["Docker", "Kubernetes", "CI/CD"],
        "bonus": ["AWS", "Team leadership"]
      },
      "suggestions": [
        "Add Docker and Kubernetes experience if you have any",
        "Emphasize AWS experience more prominently",
        "Highlight team leadership in achievements"
      ]
    }
  }
}
```

**Match Status Values:**
- `poor` (0-40)
- `fair` (41-60)
- `good` (61-80)
- `excellent` (81-100)

**Status Codes:**
- `200` - Match complete
- `400` - Invalid input
- `401` - Unauthorized

---

### **10. Get All Resumes**

**GET** `/api/resume/list?isPrimary=true&limit=10&page=1`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "resumes": [
      {
        "resumeId": "507f1f77bcf86cd799439011",
        "fileName": "resume.pdf",
        "atsScore": 82,
        "isPrimary": true,
        "uploadedAt": "2024-01-15T10:00:00Z",
        "analyzedAt": "2024-01-15T10:05:00Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

**Status Codes:**
- `200` - Resumes retrieved
- `401` - Unauthorized

---

### **11. Get Specific Resume**

**GET** `/api/resume/:resumeId`

**Auth:** Required ✅

**Response:** Detailed resume with full analysis (same as analyze endpoint)

---

### **12. Delete Resume**

**DELETE** `/api/resume/:resumeId`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

---

## 💻 **CODING APIs**

### **13. Get All Coding Problems**

**GET** `/api/coding/problems?difficulty=easy&limit=20&page=1`

**Auth:** Required ✅

**Query Parameters:**
- `difficulty`: "easy", "medium", "hard" (optional)
- `limit`: Max 100, Default 20
- `page`: Default 1
- `topic`: Filter by topic like "arrays", "strings", etc (optional)

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "problems": [
      {
        "problemId": "problem-1",
        "title": "Two Sum",
        "description": "Given an array of integers nums and an integer target...",
        "difficulty": "easy",
        "acceptanceRate": 47.3,
        "submissions": 1234567,
        "topic": "arrays",
        "similarProblems": 5
      },
      {
        "problemId": "problem-2",
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "medium",
        "acceptanceRate": 33.5,
        "submissions": 987654,
        "topic": "sliding-window"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 20
  }
}
```

**Status Codes:**
- `200` - Problems retrieved
- `401` - Unauthorized

---

### **14. Get Specific Problem**

**GET** `/api/coding/problems/:problemId`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "problemId": "problem-1",
    "title": "Two Sum",
    "difficulty": "easy",
    "description": "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target...",
    "examples": [
      {
        "input": {
          "nums": "[2,7,11,15]",
          "target": "9"
        },
        "output": "[0,1]",
        "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
      }
    ],
    "constraints": [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9"
    ],
    "topics": ["arrays", "hash-table"],
    "companies": ["Google", "Meta", "Apple"],
    "acceptanceRate": 47.3,
    "hints": [
      "A really brute force way would be to search for all possible pairs of numbers...",
      "Think about the two numbers as a and b..."
    ]
  }
}
```

---

### **15. Submit Code Solution**

**POST** `/api/coding/submit`

**Auth:** Required ✅

**Description:** Submit code solution for evaluation

**Request Body:**
```json
{
  "problemId": "problem-1",
  "language": "python",
  "code": "class Solution:\n    def twoSum(self, nums, target):\n        seen = {}\n        for i, num in enumerate(nums):\n            if target - num in seen:\n                return [seen[target - num], i]\n            seen[num] = i\n        return []"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "submissionId": "sub-12345",
    "problemId": "problem-1",
    "problemTitle": "Two Sum",
    "language": "python",
    "verdict": "accepted",
    "executionResult": {
      "status": "success",
      "runtime": "32 ms",
      "runtimePercentile": "98.5%",
      "memory": "13.8 MB",
      "memoryPercentile": "97.2%"
    },
    "testResults": {
      "passed": 50,
      "total": 50,
      "failedTests": []
    },
    "aiAnalysis": {
      "codeQuality": 92,
      "efficiency": 95,
      "readability": 88,
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)",
      "suggestions": [
        "Excellent use of hash map for O(1) lookups",
        "Consider adding input validation",
        "Add docstring for function"
      ],
      "bestPractices": [
        "Used appropriate data structure (hash map)",
        "Single pass solution - optimal time complexity",
        "Clean variable naming"
      ]
    },
    "submittedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Verdicts:**
- `accepted` - All tests passed
- `wrong-answer` - Test case failed
- `time-limit-exceeded` - Time limit exceeded
- `memory-limit-exceeded` - Memory limit exceeded
- `compilation-error` - Syntax error

**Supported Languages:**
- python, javascript, java, cpp, csharp, ruby, go

**Status Codes:**
- `200` - Submission processed
- `400` - Invalid code or problem
- `401` - Unauthorized

---

### **16. Get Coding Submissions History**

**GET** `/api/coding/submissions?limit=20&page=1&status=accepted`

**Auth:** Required ✅

**Query Parameters:**
- `limit`: Max 100
- `page`: Default 1
- `status`: Optional filter (accepted, wrong, timeout, etc)
- `language`: Optional filter

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "submissions": [
      {
        "submissionId": "sub-1",
        "problemTitle": "Two Sum",
        "difficulty": "easy",
        "language": "python",
        "verdict": "accepted",
        "runtime": "32 ms",
        "submittedAt": "2024-01-15T10:30:00Z"
      },
      {
        "submissionId": "sub-2",
        "problemTitle": "Longest Substring",
        "difficulty": "medium",
        "language": "javascript",
        "verdict": "accepted",
        "runtime": "64 ms",
        "submittedAt": "2024-01-14T15:20:00Z"
      }
    ],
    "total": 25,
    "page": 1,
    "limit": 20,
    "stats": {
      "totalSubmissions": 25,
      "accepted": 20,
      "rejected": 5,
      "acceptanceRate": 80
    }
  }
}
```

---

### **17. Get Specific Submission**

**GET** `/api/coding/submissions/:submissionId`

**Auth:** Required ✅

**Response:** Full submission details with code and analysis

---

## 🏆 **LEADERBOARD APIs**

### **18. Get Global Leaderboard**

**GET** `/api/leaderboard?page=1&limit=50`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "userId": "507f1f77bcf86cd799439011",
        "userName": "AlgoMaster",
        "userEmail": "algomaster@example.com",
        "tier": "Diamond",
        "overallScore": 5000,
        "codingScore": 3000,
        "interviewScore": 2000,
        "problemsSolved": 150,
        "interviewsCompleted": 25,
        "successRate": 85.5
      },
      {
        "rank": 2,
        "userName": "CodeNinja",
        "tier": "Platinum",
        "overallScore": 4800,
        "problemsSolved": 140,
        "interviewsCompleted": 22,
        "successRate": 83.2
      }
    ],
    "total": 250,
    "page": 1,
    "limit": 50
  }
}
```

**Tier System:**
- 🥉 Bronze: 0-1000 points
- 🥈 Silver: 1001-2000 points
- 🥇 Gold: 2001-3500 points
- 💎 Platinum: 3501-4500 points
- 💎 Diamond: 4501+ points

---

### **19. Get User Leaderboard Position**

**GET** `/api/leaderboard/user/:userId`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "rank": 45,
    "globalPercentile": 82.5,
    "userStats": {
      "userId": "507f1f77bcf86cd799439011",
      "userName": "JohnDoe",
      "tier": "Gold",
      "overallScore": 2500,
      "problemsSolved": 75,
      "interviewsCompleted": 12
    }
  }
}
```

---

### **20. Get Weekly Leaderboard**

**GET** `/api/leaderboard/weekly/ranking?page=1&limit=50`

**Auth:** Required ✅

**Response:** Same format as global leaderboard but for current week

---

### **21. Get Monthly Leaderboard**

**GET** `/api/leaderboard/monthly/ranking?page=1&limit=50`

**Auth:** Required ✅

**Response:** Same format as global leaderboard but for current month

---

### **22. Get Trending Users**

**GET** `/api/leaderboard/trending?limit=10`

**Auth:** Required ✅

**Description:** Top performing users based on recent activity

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "trendingUsers": [
      {
        "rank": 1,
        "userName": "RisingCoder",
        "weeklyGain": "+500 points",
        "problemsThisWeek": 25,
        "tier": "Silver",
        "trend": "↗️ Up 10 positions"
      }
    ],
    "total": 10
  }
}
```

---

## 📊 **DASHBOARD APIs**

### **23. Get Dashboard Overview**

**GET** `/api/dashboard`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "userProfile": {
      "name": "John Doe",
      "email": "john@example.com",
      "joinDate": "2024-01-01T00:00:00Z",
      "totalStudyHours": 45
    },
    "statistics": {
      "problemsSolved": 25,
      "resumes": 2,
      "averageScore": 78,
      "interviewsCompleted": 5,
      "leaderboardRank": 45,
      "currentStreak": 3
    },
    "weakAreas": ["graphs", "dynamic-programming"],
    "strongAreas": ["arrays", "strings", "hash-table"],
    "recentChats": [
      {
        "sessionId": "uuid-1",
        "title": "Interview Preparation",
        "lastMessage": "Great tips on array problems",
        "lastMessageTime": "2024-01-15T10:30:00Z"
      }
    ],
    "todayStats": {
      "studyTime": 2,
      "problemsAttempted": 3,
      "tasksCompleted": 2
    }
  }
}
```

---

### **24. Get Weekly Statistics**

**GET** `/api/dashboard/weekly`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "currentWeek": {
      "problemsCompleted": 10,
      "averageScore": 82,
      "interviewsCompleted": 2,
      "studyHours": 12
    },
    "previousWeek": {
      "problemsCompleted": 8,
      "averageScore": 75,
      "interviewsCompleted": 1,
      "studyHours": 10
    },
    "weeklyComparison": {
      "problemsImprovement": "+25%",
      "scoreImprovement": "+9.3%",
      "studyTimeImprovement": "+20%"
    }
  }
}
```

---

### **25. Get Monthly Statistics**

**GET** `/api/dashboard/monthly`

**Auth:** Required ✅

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "currentMonth": {
      "problemsCompleted": 35,
      "averageScore": 80,
      "interviewsCompleted": 8,
      "studyHours": 50
    },
    "lastSixMonths": [
      {
        "month": "December 2023",
        "problemsCompleted": 30,
        "averageScore": 75,
        "studyHours": 45
      }
    ],
    "monthlyTrend": "↗️ Improving"
  }
}
```

---

### **26. Update Profile**

**PUT** `/api/dashboard/profile`

**Auth:** Required ✅

**Request Body:**
```json
{
  "bio": "Passionate about coding and interviews",
  "location": "San Francisco",
  "yearsExperience": 5,
  "preferredRole": "Software Engineer",
  "avatar": "https://..."
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "bio": "Passionate about coding and interviews",
    "location": "San Francisco",
    "yearsExperience": 5
  }
}
```

---

## ⚠️ **ERROR RESPONSES**

All errors follow this format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "code": "ERROR_CODE",
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Common Error Codes:**
- `INVALID_REQUEST` - Malformed request
- `UNAUTHORIZED` - Missing/invalid token
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Input validation failed
- `DUPLICATE_ENTRY` - Email/unique constraint violation
- `INTERNAL_SERVER_ERROR` - Unexpected server error
- `RATE_LIMIT_EXCEEDED` - Too many requests

---

## 🔗 **RATE LIMITING**

All API endpoints have rate limiting:
- **Authenticated Users:** 1000 requests per hour
- **Unauthenticated:** 100 requests per hour

Response includes rate limit info:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1705326600
```

---

## 🔑 **AUTHENTICATION**

All endpoints requiring authentication use Bearer tokens:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Token Details:**
- Expires in 30 days
- Stored in localStorage as `token`
- Include in all authenticated requests

---

## 📍 **BASE URL**

- **Development:** `https://your-backend.onrender.com/api`
- **Production:** `https://api.yourdomain.com/api`

---

**For implementation examples, see JARVIS_QUICK_START_GUIDE.md**
