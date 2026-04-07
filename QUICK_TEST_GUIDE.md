# 🧪 QUICK START TESTING GUIDE

## ⚡ **5-MINUTE SETUP & TEST**

### **STEP 1: Prepare Backend (2 minutes)**

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Check if .env file exists:**
   ```bash
   ls -la .env
   # or Windows: dir .env
   ```

3. **If NO .env file, create it:**
   ```bash
   # Copy from template
   cp .env.example .env
   # Windows: copy .env.example .env
   ```

4. **Edit .env with your MongoDB details:**
   ```env
   MONGO_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/your_db_name
   JWT_SECRET=test_secret_key_12345
   PORT=9001
   ```

5. **Install dependencies (if not done):**
   ```bash
   npm install
   ```

---

### **STEP 2: Start Backend (1 minute)**

```bash
npm run dev
```

**✅ You should see this output:**
```
🔍 Environment Check:
✅ MONGO_URI: ✓ Set
✅ JWT_SECRET: ✓ Set
✅ PORT: 9001 (default)

✅ MongoDB connected successfully to: mongodb+srv://...
✅ Server Started on https://your-backend.onrender.com
```

**❌ If you see errors, check:**
- [ ] MONGO_URI is correct
- [ ] JWT_SECRET is set
- [ ] MongoDB connection string is valid
- [ ] Database is accessible

---

### **STEP 3: Prepare Frontend (1 minute)**

**Open a NEW terminal tab/window**

```bash
cd frontend
```

**Check .env.local exists:**
```bash
ls -la .env.local
# Windows: dir .env.local
```

**If NO .env.local, create it:**
```bash
cp .env.example .env.local
# Windows: copy .env.example .env.local
```

**Verify it contains:**
```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

**Install dependencies (if needed):**
```bash
npm install
```

---

### **STEP 4: Start Frontend (1 minute)**

```bash
npm run dev
```

**✅ You should see:**
```
  ➜  Local:   http://localhost:5173/
```

---

### **STEP 5: Test in Browser**

1. **Open browser and go to:**
   ```
   http://localhost:5173
   ```

2. **You should see the landing page**

3. **Open Developer Console:**
   - Windows/Linux: Press **Ctrl + Shift + J** (Chrome) or **F12** (Firefox)
   - Mac: Press **Cmd + Option + J** (Chrome) or **Cmd + Option + K** (Firefox)

4. **Go to Console tab**
   - You should NOT see any errors yet

---

## 🧪 **TEST 1: SIGNUP**

### **Steps:**
1. Click "Sign Up" link on the page
2. Fill in the form:
   - **Full Name:** John Doe
   - **Email:** john123@test.com
   - **Password:** password123
3. **Click Sign Up button**

### **✅ Success Indicators:**

**In Frontend Console (F12 → Console):**
```
📝 Signup attempt with: {name: 'John Doe', email: 'john123@test.com', hasPassword: true}
📤 Sending signup request to: https://your-backend.onrender.com/api/auth/signup
📦 Request payload: {name: 'John Doe', email: 'john123@test.com'}
✅ Signup response received: {success: true, data: {...}, message: 'User registered successfully'}
💾 Token saved to localStorage
```

**In Backend Terminal:**
```
📨 POST /auth/signup
Body: {name: 'John Doe', email: 'john123@test.com', password: 'password123'}

📝 Signup request received: {name: 'John Doe', email: 'john123@test.com', hasPassword: true}
🔐 Hashing password...
👤 Creating new user: john123@test.com
✅ User registered successfully: john123@test.com
```

**In Browser:**
- ✅ Green toast: "Account created successfully!"
- ✅ Redirected to Dashboard

---

### **❌ If Signup Fails - Check These:**

**Error: "User with this email already exists"**
- **Cause:** Email was already used in previous test
- **Fix:** Use a different email (e.g., john456@test.com)

**Error: "Cannot connect to server"**
- **Cause:** Backend not running
- **Fix:** Check Terminal 1 - Is backend still running? If not: `npm run dev`

**Error: "Password must be at least 6 characters"**
- **Cause:** Password is too short
- **Fix:** Use minimum 6 character password

**Error: "Invalid email format"**
- **Cause:** Email doesn't look valid
- **Fix:** Use format: name@domain.com

---

## 🧪 **TEST 2: LOGIN**

### **Steps:**
1. Logout or clear browser (or just go back to Login page)
2. Click "Sign In" link
3. Fill in the form:
   - **Email or Username:** john123@test.com (from signup)
   - **Password:** password123
4. Click Sign In button

### **✅ Success Indicators:**

**In Frontend Console:**
```
📝 Login attempt with: {email: 'john123@test.com', hasPassword: true}
📤 Sending login request to: https://your-backend.onrender.com/api/auth/login
📦 Request payload: {email: 'john123@test.com'}
✅ Login response received: {success: true, data: {...}, message: 'Login successful'}
💾 Token saved to localStorage
```

**In Backend Terminal:**
```
📨 POST /auth/login
Body: {email: 'john123@test.com', password: 'password123'}

📝 Login request received: {email: 'john123@test.com', hasPassword: true}
🔍 Searching for user with login ID: john123@test.com
👤 User found: John Doe (john123@test.com)
🔐 Password valid: true
✅ Login successful for user: john123@test.com
```

**In Browser:**
- ✅ Green toast: "Login successful!"
- ✅ Redirected to Dashboard
- ✅ Token visible in browser DevTools → Application → Local Storage

---

### **❌ If Login Fails - Check These:**

**Error: "Invalid email/username or password"**
- **Cause:** Email doesn't exist or password is wrong
- **Fix:** 
  - Check you used the EXACT email from signup
  - Check password is correct (case-sensitive!)

**Error: "Cannot connect to server"**
- **Cause:** Backend not running
- **Fix:** Restart backend: `npm run dev`

---

## 📱 **TEST 3: VERIFY DATABASE**

To confirm data is actually saved in MongoDB:

### **Option A: MongoDB Compass (Visual)**
1. Open MongoDB Compass
2. Connect with your MONGO_URI
3. Navigate to: `interview_ai_db` → `users`
4. You should see your test user document

### **Option B: MongoDB Shell**
```bash
mongo
use interview_ai_db
db.users.find()
# Should show: { name: 'John Doe', email: 'john123@test.com', ... }
```

---

## 🆘 **EMERGENCY DEBUGGING**

If nothing is working, follow this checklist:

### **Backend Issues:**
- [ ] Terminal shows: `❌ MONGO_URI: ❌ NOT SET` → Edit backend/.env
- [ ] Terminal shows: `❌ JWT_SECRET: ❌ NOT SET` → Edit backend/.env
- [ ] Terminal shows: `❌ MongoDB connection error` → Check MongoDB URI
- [ ] Terminal shows: `Cannot find port 9001` → Change PORT in .env

### **Frontend Issues:**
- [ ] Browser shows blank page → Check if Vite is running
- [ ] Console error about API URL → Check .env.local has VITE_API_BASE_URL
- [ ] "404 Not Found" → Vite might not be serving the page

### **Network Issues:**
- [ ] "Failed to fetch" → Backend not running or wrong API URL
- [ ] "Network timeout" → Firewall blocking port 9001
- [ ] "CORS error" → Backend CORS settings need update

---

## 🎯 **SUCCESS CHECKLIST**

After running all tests, you should have:

- [ ] ✅ Backend running on port 9001
- [ ] ✅ Frontend running on port 5173
- [ ] ✅ Created an account via signup
- [ ] ✅ Logged in with that account
- [ ] ✅ Saw detailed console logs on both sides
- [ ] ✅ User data saved in MongoDB
- [ ] ✅ Token saved in browser localStorage
- [ ] ✅ No CORS errors
- [ ] ✅ No 500 server errors

**If ALL items are checked: 🎉 YOUR AUTH SYSTEM IS WORKING!**

---

## 📝 **NEXT STEPS**

1. Clear your console logs (so they don't get messy)
2. Test logout functionality
3. Test with different passwords to verify password validation
4. Test with invalid emails to verify format validation
5. Test trying to signup with same email twice (should fail appropriately)

---

**Need help? Check the detailed: [AUTH_DEBUG_SETUP_GUIDE.md](./AUTH_DEBUG_SETUP_GUIDE.md)**
