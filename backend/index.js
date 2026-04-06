import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database-config.js';
import authRoutes from './routes/auth-route.js';
import aiRoutes from './routes/ai-route.js';
import sessionRoutes from './routes/session-route.js';
import dashboardRoutes from './routes/dashboard-route.js';
import debugRoutes from './routes/debug-route.js';
import jarvisRoutes from './routes/jarvis-route.js';
import resumeRoutes from './routes/resume-route.js';
import codingRoutes from './routes/coding-route.js';
import leaderboardRoutes from './routes/leaderboard-route.js';

// Load env
dotenv.config();

console.log('\n🔍 Environment Check:');
console.log('✅ MONGO_URI:', process.env.MONGO_URI ? '✓ Set' : '❌ NOT SET');
console.log('✅ JWT_SECRET:', process.env.JWT_SECRET ? '✓ Set' : '❌ NOT SET');
console.log('✅ PORT:', process.env.PORT || '9001 (default)');

const app = express();

// Serve uploaded files
import path from 'path'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadsDir = path.join(__dirname, 'uploads')
app.use('/uploads', express.static(uploadsDir))

// Connect to DB
connectDB();

// Middlewares
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (origin.match(/^http:\/\/localhost:\d+$/)) return callback(null, true);

      const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://localhost:3000'
      ];
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`\n📨 ${req.method} ${req.path}`);
  console.log('Headers:', {
    'Content-Type': req.get('content-type'),
    Authorization: req.get('authorization') ? 'Present' : 'Missing'
  });
  if (req.method === 'POST' || req.method === 'PUT') console.log('Body:', req.body);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/jarvis', jarvisRoutes);
app.use('/api/debug', debugRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Health check
app.get('/', (req, res) => res.send('🚀 API is running successfully'));

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  console.error('❌ Stack:', err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation Error', error: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    return res.status(400).json({ success: false, message: 'Duplicate entry found' });
  }

  res.status(500).json({ success: false, message: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 9001;

app.listen(PORT, () => {
  console.log(`✅ Server Started on http://localhost:${PORT}`);
});
