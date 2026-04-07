# 🎯 JARVIS AI Platform - Quick Start Guide

## ⚡ 5-Minute Setup

### **Step 1: Environment Setup**
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your:
# - MONGO_URI: mongodb://localhost:27017/interview_app
# - JWT_SECRET: any_secret_string
# - OPENAI_API_KEY: sk-... (from https://platform.openai.com/api-keys)

# Frontend
cd frontend
cp .env.example .env.local
# Edit .env.local:
# - VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

### **Step 2: Install & Run**
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev
# You should see: ✅ Server running on https://your-backend.onrender.com

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
# Open: http://localhost:5173
```

---

## 🧪 Feature Testing Checklist

### **TEST 1: User Authentication** ✅

**Signup:**
1. Go to http://localhost:5173/signup
2. Fill form:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `Test@123`
3. Click "Sign Up"
4. **Expected:** Redirected to login, success toast

**Login:**
1. Go to http://localhost:5173/login
2. Enter credentials:
   - Email: `test@example.com`
   - Password: `Test@123`
3. Click "Login"
4. **Expected:** Redirected to dashboard, token in localStorage

**Check Token:**
```javascript
// Open browser console (F12) and run:
localStorage.getItem('token')
// Should return a long JWT string
```

---

### **TEST 2: Jarvis AI Chat** 🤖

1. Go to http://localhost:5173/jarvis
2. **Message 1:** "Help me prepare for a software engineer interview"
   - **Expected:** AI response about interview prep
   - **Check Console:** Shows API call to `/api/jarvis/chat`

3. **Message 2:** "What are the best data structure questions?"
   - **Expected:** AI lists common DS problems
   - **Check Console:** Shows new message + API call

4. **Check Session Management:**
   - Click any previous session in left sidebar
   - **Expected:** Chat history loads
   - Try "Delete Session" button
   - **Expected:** Session removes from list

**Backend Console Output:**
```
📝 Request: POST /api/jarvis/chat
✅ Message received: "Help me prepare..."
🤖 OpenAI Response: [AI response text]
```

---

### **TEST 3: Resume Analyzer** 📄

1. Go to http://localhost:5173/resume

**Step 1 - Upload Resume:**
```
Paste this sample resume:

John Doe
Software Engineer | 5 Years Experience

SKILLS:
Python, JavaScript, React, Node.js, MongoDB, AWS

EXPERIENCE:
- Senior Software Engineer at TechCorp (2021-2023)
  * Built microservices using Node.js
  * Managed MongoDB databases
  * Led team of 3 developers

EDUCATION:
BS Computer Science - Stanford University (2018)
```

2. Click "Analyze Resume"
3. **Expected on Results Screen:**
   - ATS Score: 75-85 (shown as progress bar)
   - Skills Found: Python, JavaScript, React, Node.js, MongoDB, AWS
   - Missing Keywords: Cloud Architecture, CI/CD, Agile
   - Improvement Suggestions: Add metrics, quantify achievements

**Step 2 - Match with Job Description:**
```
Paste this JD:

Senior Software Engineer
5+ years experience with Python, Node.js, MongoDB
AWS, Docker, Kubernetes experience
Team lead experience required
```

4. Click "Match with JD"
5. **Expected:**
   - Match Percentage: 80-90%
   - Matched Keywords: [highlighted in green]
   - Missing Keywords: [highlighted in red]
   - Suggestions: How to improve match

**Backend Console:**
```
✅ Resume analyzed: ATS Score = 82
✅ Job matching completed: Match % = 85%
```

---

### **TEST 4: Coding Problems** 💻

1. Go to http://localhost:5173/coding

2. **Problem List:**
   - **Expected:** 3 default problems shown:
     - Two Sum (Easy)
     - Reverse String (Easy)
     - Longest Substring Without Repeating (Medium)

3. **Click "Two Sum" Problem**
   - **Expected:** Problem description loads on right:
     - Example Input/Output
     - Problem explanation
     - Constraints

4. **Language Selection:**
   - Keep Python selected

5. **Code Solution:**
```python
def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
```

6. **Submit Code:**
   - Click "Submit"
   - **Expected:** Results panel shows:
     - ✅ Verdict: Accepted
     - Execution: Time: 2ms, Memory: 5MB
     - AI Analysis scores: Quality 90/100, Efficiency 85/100, Readability 92/100
     - Suggestions: 2-3 improvements shown

**Try Different Language:**
1. Select "JavaScript"
2. Write same algorithm
3. Submit again
4. **Expected:** Works same way with different language

**Backend Console:**
```
✅ Code received: Python solution
✅ AI Analysis completed
Score - Quality: 90, Efficiency: 85, Readability: 92
```

---

### **TEST 5: Leaderboard** 🏆

1. Go to http://localhost:5173/leaderboard

2. **Global Leaderboard:**
   - **Expected:** Table shows top 50 users with:
     - Rank (1, 2, 3...)
     - User name
     - Tier (Bronze/Silver/Gold/Platinum/Diamond)
     - Overall Score
     - Problems Solved
     - Interviews Completed

3. **Switch Filters:**
   - Click "Weekly" 
     - **Expected:** Rankings change to weekly perspective
   - Click "Monthly"
     - **Expected:** Monthly rankings shown
   - Click "Trending"
     - **Expected:** Top 10 most active users

4. **Pagination:**
   - Click "Next Page"
   - **Expected:** Shows users ranked 51-100
   - Click "Previous"
   - **Expected:** Back to top 50

5. **Mobile Responsive:**
   - Shrink browser window (< 768px)
   - **Expected:** 
     - Table changes to card layout
     - Cards show Rank, User, Tier on top
     - Stats in 3-column grid below each card

**Backend Console:**
```
✅ Leaderboard fetched
✅ Pagination: page 1, limit 50
✅ 50 users returned with rankings
```

---

### **TEST 6: Dashboard** 📊

1. Go to http://localhost:5173/dashboard

2. **User Profile Section:**
   - **Expected:** Shows name, email, avatar, total stats

3. **Statistics Cards:**
   - Problems Solved: 0 (first time)
   - Resumes Created: 0
   - Average Interview Score: -- (no interviews yet)
   - Leaderboard Rank: -- (no rank yet)

4. **Recent Activity:**
   - **Expected:** Shows recent chats from Jarvis
   - As you test other features, activity updates

5. **Click Profile Edit:**
   - Update bio: "Passionate about coding"
   - Update location: "San Francisco"
   - Click Save
   - **Expected:** Success toast, profile updates

---

## 🧠 API Testing with Postman/Thunder Client

### **Setup:**
1. Install Thunder Client (VS Code Extension)
2. Or use Postman (https://postman.com)

### **Test Auth Endpoint:**

**POST** `https://your-backend.onrender.com/api/auth/login`

Headers:
```
Content-Type: application/json
```

Body:
```json
{
  "email": "test@example.com",
  "password": "Test@123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "63f...",
    "name": "Test User",
    "email": "test@example.com"
  }
}
```

---

### **Test Jarvis Endpoint:**

**POST** `https://your-backend.onrender.com/api/jarvis/chat`

Headers:
```
Content-Type: application/json
Authorization: Bearer [YOUR_TOKEN]
```

Body:
```json
{
  "message": "What is a binary search tree?"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-string",
    "messages": [
      {
        "role": "user",
        "content": "What is a binary search tree?"
      },
      {
        "role": "assistant",
        "content": "A binary search tree is..."
      }
    ]
  }
}
```

---

### **Test Resume Endpoint:**

**POST** `https://your-backend.onrender.com/api/resume/analyze`

Headers:
```
Content-Type: application/json
Authorization: Bearer [YOUR_TOKEN]
```

Body:
```json
{
  "resumeText": "John Doe\nSoftware Engineer\nPython, JavaScript, React"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "atsScore": 82,
    "grammarIssues": [...],
    "missingKeywords": ["AWS", "Docker"],
    "suggestedImprovements": [...],
    "extractedSkills": ["Python", "JavaScript", "React"],
    "overallScore": 78
  }
}
```

---

### **Test Leaderboard Endpoint:**

**GET** `https://your-backend.onrender.com/api/leaderboard?page=1&limit=10`

Headers:
```
Authorization: Bearer [YOUR_TOKEN]
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "userName": "Top User",
        "tier": "Diamond",
        "overallScore": 5000,
        "problemsSolved": 150,
        "interviewsCompleted": 25
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 10
  }
}
```

---

## 🐛 Troubleshooting

### **Issue: "Cannot connect to server"**
```
Error: Request failed with status 0
Solution: 
1. Check backend: npm run dev in backend directory
2. Check port: Should be 9001 (https://your-backend.onrender.com)
3. Check CORS: Browser console should not show CORS errors
```

### **Issue: "OpenAI API Error"**
```
Error: OpenAI API invalid_api_key
Solution:
1. Get key from https://platform.openai.com/api-keys
2. Add to .env: OPENAI_API_KEY=sk-...
3. Restart backend: npm run dev
```

### **Issue: "MongoDB connection failed"**
```
Error: MongooseError: Cannot connect to MongoDB
Solution:
1. Check local MongoDB: mongod (start service)
2. Or use Atlas: mongodb+srv://user:pass@cluster.mongodb.net/dbname
3. Update MONGO_URI in .env
```

### **Issue: "Token expired"**
```
Error: Unauthorized, token expired
Solution:
1. Login again at /login
2. New token created in localStorage
3. Try request again
```

### **Issue: "CORS error"**
```
Error: Access to XMLHttpRequest blocked by CORS
Solution:
1. Frontend should be on localhost:5173
2. Backend should be on https://your-backend.onrender.com
3. Both running with npm run dev (development mode)
```

---

## ✅ Final Verification Checklist

After following this guide, you should be able to:

- [ ] Sign up and create a new user account
- [ ] Login with correct email/password
- [ ] Chat with Jarvis AI and get responses
- [ ] Analyze a resume and get ATS score
- [ ] Match resume with job description
- [ ] Solve coding problems with multiple languages
- [ ] Submit code and get AI analysis
- [ ] View leaderboard with rankings
- [ ] Filter leaderboard by Global/Weekly/Monthly/Trending
- [ ] Edit profile information
- [ ] See API calls in browser console
- [ ] See server logs in backend terminal

---

## 🚀 Next Steps

### Immediate (Day 1):
1. Test all 6 features above
2. Verify all API endpoints working
3. Check console for any errors

### Short Term (Week 1):
1. Create seed data (10+ test users)
2. Add more sample coding problems
3. Implement file upload for resumes

### Medium Term (Month 1):
1. Voice interview mode
2. Video interview with face analysis
3. GitHub profile analyzer
4. Email reminders

### Long Term (Quarter 1):
1. Advanced recommendation engine
2. Multi-language support
3. Collaborative features
4. Mobile app version

---

## 📞 Support

**For immediate help:**
1. Check browser console (F12 → Console tab)
2. Check backend terminal
3. Review MongoDB logs
4. Verify .env file has all required keys

**For API testing:**
- Use Thunder Client or Postman
- Copy examples from this guide
- Check Authorization header has Bearer token

**For code issues:**
- All code is production-ready
- Check line-by-line implementation
- Verify packages installed with npm list

---

**Happy Testing! 🎉**
