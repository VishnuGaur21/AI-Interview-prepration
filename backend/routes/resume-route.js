import express from "express";
import Resume from "../models/resume-model.js";
import { verifyToken } from "../middlewares/auth-middleware.js";
import OpenAIService from "../utils/ai/openai-service.js";
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { extractTextFromFile } from '../utils/extract-text.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir)
  },
  filename: function (req, file, cb) {
    const safe = file.originalname.replace(/[^a-z0-9\.\-_]/gi, '_')
    const name = `${Date.now()}-${safe}`
    cb(null, name)
  }
})

const upload = multer({ storage })

const router = express.Router();

/**
 * POST /api/resume/analyze - Analyze resume with AI
 */
router.post("/analyze", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeText, resumeId } = req.body;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Resume text is required"
      });
    }

    console.log("📄 Analyzing resume for user:", userId);

    // Get AI analysis
    const analysis = await OpenAIService.analyzeResume(resumeText);

    // Update resume in database if resumeId provided
    let resume = null;
    if (resumeId) {
      resume = await Resume.findByIdAndUpdate(
        resumeId,
        {
          extractedText: resumeText,
          analysis: analysis,
          "analysis.aiAnalysis": analysis.summary || ""
        },
        { new: true }
      );
    } else {
      // Create new resume record
      resume = new Resume({
        userId,
        fileName: "Uploaded Resume",
        fileUrl: "",
        fileType: "txt",
        extractedText: resumeText,
        analysis: analysis,
        isPrimary: true
      });
      await resume.save();
    }

    console.log("✅ Resume analysis complete");
    res.status(200).json({
      success: true,
      data: {
        resumeId: resume._id,
        analysis: analysis,
        timestamp: new Date()
      },
      message: "Resume analyzed successfully"
    });
  } catch (error) {
    console.error("❌ Resume analysis error:", error);
    if (error.code === 'OPENAI_API_KEY_NOT_CONFIGURED' || (error.message && error.message.includes('OPENAI_API_KEY'))) {
      return res.status(503).json({ success: false, message: 'AI service not configured: OPENAI_API_KEY is missing' });
    }
    res.status(500).json({
      success: false,
      message: `Resume analysis error: ${error.message}`
    });
  }
});


/**
 * POST /api/resume/upload - Upload resume file (pdf/docx/txt) and analyze
 */
router.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    const userId = req.user.id;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    console.log('📄 Resume upload received:', req.file.filename, req.file.mimetype);

    const savedPath = path.join(uploadsDir, req.file.filename)
    console.log('🔖 Saved path for extraction:', savedPath)

    const orig = req.file.originalname
    let extractedText = ''
    try {
      const { text } = await extractTextFromFile(savedPath, orig, req.file.mimetype)
      extractedText = text || ''
    } catch (e) {
      // If DOC support message, return 415 friendly
      const msg = e.message || 'Could not extract text from file.'
      if (msg && msg.toLowerCase().includes('doc files are not')) {
        return res.status(415).json({ success: false, message: msg })
      }
      return res.status(422).json({ success: false, message: msg })
    }

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(422).json({ success: false, message: 'Could not extract text from the uploaded file' });
    }

    // Analyze via AI (Ollama preferred)
    const analysis = await OpenAIService.analyzeResume(extractedText)

    // Build accessible fileUrl
    const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 9001}`
    const fileUrl = `${serverUrl.replace(/\/$/, '')}/uploads/${req.file.filename}`

    const fileType = orig.endsWith('.pdf') ? 'pdf' : (orig.endsWith('.docx') ? 'docx' : 'txt')

    const resume = new Resume({
      userId,
      fileName: req.file.originalname,
      fileUrl: fileUrl,
      fileType: fileType,
      extractedText,
      analysis,
      isPrimary: true
    })
    await resume.save()

    res.status(201).json({ success: true, data: { resumeId: resume._id, analysis, fileUrl, extractedText }, message: 'Resume uploaded and analyzed' })
  } catch (error) {
    console.error('❌ Resume upload error:', error && (error.stack || error.message || error));
    if (error && (error.code === 'OPENAI_API_KEY_NOT_CONFIGURED' || (error.message && error.message.includes('OPENAI_API_KEY')))) {
      return res.status(503).json({ success: false, message: 'AI service not configured: OPENAI_API_KEY is missing' });
    }
    res.status(500).json({ success: false, message: `Resume upload error: ${error.message || String(error)}` });
  }
})

/**
 * POST /api/resume/match - Match resume with job description
 */
router.post("/match", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeText, jobDescription, resumeId } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Resume text and job description are required"
      });
    }

    console.log("🔍 Matching resume with job description for user:", userId);

    // Get matching result from AI
    const matchResult = await OpenAIService.matchResumeWithJD(resumeText, jobDescription);

    // Update resume with match result
    if (resumeId) {
      await Resume.findByIdAndUpdate(
        resumeId,
        {
          $push: {
            jobMatches: {
              matchPercentage: matchResult.matchPercentage,
              missingKeywords: matchResult.missingKeywords,
              matchedKeywords: matchResult.matchedKeywords,
              suggestions: matchResult.suggestions
            }
          }
        }
      );
    }

    console.log("✅ Resume matching complete");
    res.status(200).json({
      success: true,
      data: matchResult,
      message: "Resume matched with job description successfully"
    });
  } catch (error) {
    console.error("❌ Resume matching error:", error);
    res.status(500).json({
      success: false,
      message: `Resume matching error: ${error.message}`
    });
  }
});

/**
 * GET /api/resume/list - Get all resumes for user
 */
router.get("/list", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("📋 Fetching resumes for user:", userId);

    const resumes = await Resume.find({ userId })
      .select("fileName fileType uploadedAt analysis.atsScore analysis.overallScore isPrimary")
      .sort({ uploadedAt: -1 });

    console.log("✅ Resumes fetched:", resumes.length);
    res.status(200).json({
      success: true,
      data: resumes,
      count: resumes.length,
      message: "Resumes retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Resumes fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Resumes fetch error: ${error.message}`
    });
  }
});

/**
 * GET /api/resume/:resumeId - Get specific resume details
 */
router.get("/:resumeId", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    console.log("📖 Fetching resume:", resumeId);

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    console.log("✅ Resume found");
    res.status(200).json({
      success: true,
      data: resume,
      message: "Resume retrieved successfully"
    });
  } catch (error) {
    console.error("❌ Resume fetch error:", error);
    res.status(500).json({
      success: false,
      message: `Resume fetch error: ${error.message}`
    });
  }
});

/**
 * DELETE /api/resume/:resumeId - Delete resume
 */
router.delete("/:resumeId", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    console.log("🗑️ Deleting resume:", resumeId);

    const result = await Resume.deleteOne({
      _id: resumeId,
      userId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    console.log("✅ Resume deleted");
    res.status(200).json({
      success: true,
      message: "Resume deleted successfully"
    });
  } catch (error) {
    console.error("❌ Resume delete error:", error);
    res.status(500).json({
      success: false,
      message: `Resume delete error: ${error.message}`
    });
  }
});

export default router;
