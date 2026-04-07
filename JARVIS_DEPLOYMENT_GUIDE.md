# 🚀 JARVIS Platform - Deployment Guide

Complete instructions for deploying the JARVIS AI Interview Platform to production.

---

## 📋 **DEPLOYMENT OPTIONS**

### **Option 1: Railway.app** (Recommended - Easiest)
- Free tier available
- GitHub integration
- Automatic deploys
- Great for prototypes → production

### **Option 2: Heroku** (Classic)
- Free tier limited
- Docker support
- Easy CLI deployment
- Good documentation

### **Option 3: AWS** (Most Scalable)
- EC2 for backend
- S3 for file storage
- CloudFront for CDN
- Auto-scaling support

### **Option 4: Vercel** (Frontend) + Custom VPS (Backend)
- Vercel for React frontend
- DigitalOcean/Linode for backend
- Full control, moderate cost

---

## 🚄 **QUICK DEPLOYMENT - Railway.app**

### **Step 1: Prepare Repository**

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: JARVIS Platform"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/jarvis-platform.git
git branch -M main
git push -u origin main
```

### **Step 2: Create Backend Environment**

1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Select your repository
5. Select "Node.js" from the template

**Configure Backend:**

```bash
# In Railway dashboard:
Route: /backend
Start Command: npm run dev
Environment Variables:
  - MONGO_URI: [See MongoDB Atlas setup below]
  - JWT_SECRET: [Generate random: openssl rand -base64 32]
  - OPENAI_API_KEY: [Your OpenAI API key]
  - FRONTEND_URL: https://yourappname.vercel.app
  - PORT: 9001
  - NODE_ENV: production
```

### **Step 3: Setup MongoDB Atlas (Free Tier)**

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Build a Database"
3. Select Free Tier (M0)
4. Choose AWS region closest to you
5. Create cluster

**Get Connection String:**
1. Click "Connect"
2. Select "Drivers"
3. Copy connection string
4. Replace `<username>` and `<password>`
5. Add database name: `?retryWrites=true&w=majority&appName=JarvisApp`

**Example:**
```
mongodb+srv://jarvis_user:securepassword123@cluster0.xyz.mongodb.net/jarvis_db?retryWrites=true&w=majority&appName=JarvisApp
```

Add to Railway environment variables as `MONGO_URI`

### **Step 4: Deploy Frontend**

**Option A: Vercel (Easiest for React)**

1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Set Root Directory: `./frontend`

**Configure Frontend:**
```
Environment Variables:
  VITE_API_BASE_URL: https://your-railway-backend.up.railway.app/api
```

6. Click "Deploy"

**Option B: Railway for Frontend too**
1. In Railway, create another project
2. Select same GitHub repo
3. Select "Static Site" or "Next.js"
4. Set Root Directory: `./frontend`
5. Build Command: `npm run build`
6. Output Directory: `dist`

### **Step 5: Update API Configuration**

After deployment, update:

**Backend `.env` (Production):**
```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/jarvis_db?retryWrites=true&w=majority
JWT_SECRET=your-random-secret-here
OPENAI_API_KEY=sk-your-key
FRONTEND_URL=https://jarvis-platform.vercel.app
PORT=9001
NODE_ENV=production
CORS_ORIGINS=https://jarvis-platform.vercel.app,https://www.jarvis-platform.com
```

**Frontend `env.production` (Production):**
```env
VITE_API_BASE_URL=https://your-railway-backend.up.railway.app/api
```

---

## 🐳 **DOCKER DEPLOYMENT**

For complete control and scalability:

### **Create Docker Configuration**

**backend/Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy source code
COPY . .

# Expose port
EXPOSE 9001

# Start server
CMD ["npm", "run", "dev"]
```

**frontend/Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Build frontend
RUN npm run build

# Serve with nginx
FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**docker-compose.yml** (in root):
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "9001:9001"
    environment:
      - MONGO_URI=mongodb://mongo:27017/jarvis_db
      - JWT_SECRET=${JWT_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - NODE_ENV=production
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_BASE_URL=http://backend:9001/api
    depends_on:
      - backend

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

**Deploy with Docker:**
```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## ☁️ **AWS DEPLOYMENT**

### **Architecture:**
- **Frontend:** CloudFront + S3
- **Backend:** EC2 with Node.js
- **Database:** MongoDB Atlas or RDS
- **File Storage:** S3

### **Step 1: Backend on EC2**

1. Launch EC2 instance (Ubuntu 22.04, t3.micro eligible for free tier)
2. SSH into instance:
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

3. Install Node.js:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs npm
```

4. Clone repository:
```bash
git clone https://github.com/YOUR_USERNAME/jarvis-platform.git
cd jarvis-platform/backend
npm install
```

5. Create `.env` file and set environment variables

6. Install PM2 for process management:
```bash
npm install -g pm2
pm2 start index.js --name "jarvis-backend"
pm2 startup
pm2 save
```

7. Setup reverse proxy with Nginx:
```bash
sudo apt-get install nginx
```

**Edit `/etc/nginx/sites-available/default`:**
```nginx
server {
  listen 80;
  server_name your-domain.com;

  location / {
    proxy_pass https://your-backend.onrender.com;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

8. Setup SSL certificate (Let's Encrypt):
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### **Step 2: Frontend on S3 + CloudFront**

1. Build frontend:
```bash
cd frontend
npm run build
```

2. Create S3 bucket:
```bash
aws s3 mb s3://jarvis-frontend-prod --region us-east-1
```

3. Enable static website hosting:
```bash
aws s3 website s3://jarvis-frontend-prod --index-document index.html --error-document index.html
```

4. Upload files:
```bash
aws s3 sync dist/ s3://jarvis-frontend-prod/ --delete
```

5. Create CloudFront distribution pointing to S3 bucket

---

## 🔒 **SECURITY CHECKLIST**

### **Backend Security:**
- [ ] Set `NODE_ENV=production`
- [ ] Disable request logging in production
- [ ] Enable HTTPS only (use Nginx reverse proxy)
- [ ] Set secure CORS headers
- [ ] Implement rate limiting:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

- [ ] Use environment variables for all secrets
- [ ] Enable HSTS header:

```javascript
app.use(helmet());
```

- [ ] Validate all user inputs
- [ ] Keep dependencies updated:

```bash
npm audit fix
npm update
```

### **Database Security:**
- [ ] Enable MongoDB authentication
- [ ] Use strong passwords
- [ ] Restrict IP access in MongoDB Atlas
- [ ] Enable encryption at rest
- [ ] Enable automated backups

### **Frontend Security:**
- [ ] Serve from HTTPS only
- [ ] Implement CSP (Content Security Policy)
- [ ] Remove source maps in production
- [ ] Use SRI (Subresource Integrity) for CDN resources

---

## 📊 **MONITORING & LOGGING**

### **Backend Logs:**

```javascript
// Add to backend/index.js
const fs = require('fs');
const path = require('path');

const logStream = fs.createWriteStream(
  path.join(__dirname, 'logs', 'app.log'),
  { flags: 'a' }
);

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  logStream.write(
    `[${timestamp}] ${req.method} ${req.path} - ${req.ip}\n`
  );
  next();
});

// Error logging
process.on('unhandledRejection', (reason, promise) => {
  logStream.write(
    `[${new Date().toISOString()}] Unhandled Rejection: ${reason}\n`
  );
});
```

### **Monitoring Services:**

**Option 1: New Relic (Free tier)**
```bash
npm install newrelic
# Add: require('newrelic'); at top of index.js
```

**Option 2: Sentry (Error tracking)**
```bash
npm install @sentry/node
```

**Option 3: Better Stack (Log aggregation)**
- Sign up at https://betterstack.com
- Add logging endpoint to backend
- View all logs in centralized dashboard

---

## 🆚 **ENVIRONMENT COMPARISON**

| Aspect | Development | Production |
|--------|-------------|------------|
| Database | Local MongoDB | MongoDB Atlas |
| API | https://your-backend.onrender.com | https://api.domain.com |
| Frontend | http://localhost:5173 | https://domain.com |
| Logging | Console + Files | Centralized Service |
| SSL | None (HTTP) | Required (HTTPS) |
| Rate Limiting | None | Enabled |
| CORS | Permissive | Restrictive |
| Errors | Full stack | Generic message |
| Node Env | development | production |

---

## 🚨 **POST-DEPLOYMENT CHECKLIST**

- [ ] Test signup/login on production
- [ ] Test all 6 features (chat, resume, coding, leaderboard, etc)
- [ ] Verify API calls work with new domain
- [ ] Check browser console for errors
- [ ] Test on mobile devices
- [ ] Enable HTTPS enforcement
- [ ] Setup automated backups
- [ ] Monitor error logs
- [ ] Test failover procedures
- [ ] Document deployment process
- [ ] Setup CI/CD pipeline
- [ ] Create runbook for common issues

---

## 🔄 **CONTINUOUS DEPLOYMENT (CI/CD)**

### **GitHub Actions Example**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy JARVIS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Backend
        run: |
          ssh user@backend-server "cd jarvis && git pull && npm install && npm run build"
      
      - name: Deploy Frontend
        run: |
          npm run build
          aws s3 sync dist/ s3://jarvis-frontend-prod/
          aws cloudfront create-invalidation --id E123 --paths "/*"
```

---

## 💰 **COST ESTIMATION (Monthly)**

| Service | Free Tier | Paid (Estimated) |
|---------|-----------|-----------------|
| MongoDB Atlas | 512MB storage | $57/month (4GB) |
| Railway Backend | 100GB bandwidth | $5-50/month |
| Vercel Frontend | 100GB bandwidth | Free |
| OpenAI API | N/A (pay per use) | $5-100/month |
| **TOTAL** | **Mostly Free** | **$67-207/month** |

---

## 📞 **TROUBLESHOOTING DEPLOYMENT**

### **Issue: "Cannot connect to database"**
```
Check:
1. MongoDB Atlas IP whitelist includes server IP
2. Connection string format is correct
3. Database user has proper permissions
4. Environment variable is set correctly
```

### **Issue: "OpenAI API not working"**
```
Check:
1. API key is valid and not expired
2. Billing is enabled in OpenAI account
3. API key has sufficient quota
4. Rate limits not exceeded
```

### **Issue: "File uploads not working"**
```
Check:
1. Multer middleware is configured
2. Upload directory has write permissions
3. File size limits are appropriate
4. S3 bucket is accessible (if using S3)
```

### **Issue: "Slow response times"**
```
Solutions:
1. Enable caching headers
2. Use CDN for frontend assets
3. Optimize database queries (add indexes)
4. Scale backend with more instances
5. Use load balancer (AWS ALB, Nginx)
```

---

## 🎯 **NEXT STEPS AFTER DEPLOYMENT**

1. **Monitor Performance:**
   - Setup alerts for errors
   - Track API response times
   - Monitor database query performance

2. **Optimize:**
   - Add caching layer (Redis)
   - Implement pagination for large datasets
   - Compress images and assets
   - Minify CSS and JavaScript

3. **Scale:**
   - Implement horizontal scaling
   - Use load balancer
   - Add message queue (RabbitMQ, Redis)
   - Implement job processing (Bull, Bull Queue)

4. **Features:**
   - Add analytics dashboard
   - Implement recommendation engine
   - Add real-time notifications
   - Create admin panel

---

**🎉 Your JARVIS platform is now production-ready!**

For issues or questions, refer to official documentation:
- [Railway Docs](https://docs.railway.app)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com)
- [Express.js Guide](https://expressjs.com/guide/deployment.html)
- [Vercel Docs](https://vercel.com/docs)
