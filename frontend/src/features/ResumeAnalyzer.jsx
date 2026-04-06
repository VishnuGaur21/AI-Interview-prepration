import { useState } from "react";
import { motion } from "framer-motion";
import { FiUpload, FiFileText, FiBarChart2, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import axios from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import toast from "react-hot-toast";

const ResumeAnalyzer = () => {
  const [step, setStep] = useState("upload"); // upload, analyzing, results, match
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobDescription, setJobDescription] = useState("");
  const [matchResult, setMatchResult] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    console.log("📄 Uploading file:", file.name);
    setLoading(true);
    setUploadProgress(0);

    try {
      const allowed = ['.pdf', '.doc', '.docx', '.txt']
      const name = file.name.toLowerCase()
      if (!allowed.some(ext => name.endsWith(ext))) {
        toast.error('Unsupported file type. Use PDF, DOC, DOCX or TXT.')
        setLoading(false)
        return
      }

      const form = new FormData()
      form.append('file', file)

      const resp = await axios.post(API_PATHS.RESUME.UPLOAD, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(percent)
        }
      })

      if (resp.data && resp.data.success) {
        const { analysis: a, fileUrl } = resp.data.data
        setAnalysis(a)
        // If AI returned structured analysis, show it; otherwise keep as text
        setResumeText(resp.data.data.extractedText || '')
        setStep('results')
        toast.success('Resume uploaded and analyzed')
      } else {
        toast.error(resp.data?.message || 'Upload failed')
        setStep('upload')
      }
    } catch (error) {
      console.error('❌ Upload error:', error)
      const status = error.response?.status
      const msg = error.response?.data?.message || error.message || 'Upload failed'
      if (status === 415) {
        toast.error(msg)
      } else if (status === 422) {
        toast.error(msg)
      } else if (status === 503) {
        const lower = msg.toLowerCase()
        if (lower.includes('ollama')) {
          toast.error('AI service offline — start Ollama locally (run `ollama run llama3`)')
        } else {
          toast.error(msg)
        }
      } else {
        toast.error(msg)
      }
      setStep('upload')
    } finally {
      setLoading(false)
      setUploadProgress(0)
    }
  }

  const analyzeResume = async (text) => {
    if (!text || text.trim().length === 0) {
      toast.error("Resume text cannot be empty");
      return;
    }

    console.log("📊 Analyzing resume...", text.substring(0, 100));
    setStep("analyzing");
    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.RESUME.ANALYZE, {
        resumeText: text
      });

      if (response.data.success) {
        console.log("✅ Analysis complete");
        setAnalysis(response.data.data.analysis);
        setStep("results");
        toast.success("Resume analyzed successfully!");
      }
    } catch (error) {
      console.error("❌ Analysis error:", error);
      const status = error.response?.status;
      const msg = error.response?.data?.message || error.message || 'Analysis failed';
      if (status === 503) {
        const lower = msg.toLowerCase();
        if (lower.includes('ai service not configured')) {
          toast.error('AI service unavailable — set OPENAI_API_KEY in backend .env and restart the server');
        } else if (lower.includes('start ollama') || lower.includes('ai service offline') || lower.includes('ollama')) {
          toast.error('AI service offline — start Ollama locally (run `ollama run llama3`)');
        } else {
          toast.error(msg);
        }
      } else {
        toast.error(msg);
      }
      setStep("upload");
    } finally {
      setLoading(false);
    }
  };

  const handleMatchWithJD = async () => {
    if (!jobDescription.trim()) {
      toast.error("Please enter a job description");
      return;
    }

    console.log("🔍 Matching resume with job description...");
    setStep("analyzing");
    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.RESUME.MATCH, {
        resumeText,
        jobDescription
      });

      if (response.data.success) {
        console.log("✅ Matching complete");
        setMatchResult(response.data.data);
        setStep("match");
        toast.success("Job matching complete!");
      }
    } catch (error) {
      console.error("❌ Matching error:", error);
      toast.error(error.response?.data?.message || "Matching failed");
      setStep("results");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <motion.div
        className="max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">📄 Resume Analyzer</h1>
          <p className="text-gray-300">Powered by AI - Get insights on your resume quality</p>
        </div>

        {/* Upload Step */}
        {step === "upload" && (
          <motion.div
            className="glass rounded-2xl p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="border-2 border-dashed border-orange-500 rounded-xl p-12 text-center hover:bg-white/5 transition-colors cursor-pointer"
              onClick={() => document.getElementById("fileInput")?.click()}
            >
              <FiUpload className="mx-auto text-orange-500 mb-4" size={48} />
              <h3 className="text-white text-2xl font-semibold mb-2">Upload Your Resume</h3>
              <p className="text-gray-400 mb-4">Drag and drop or click to select</p>
              <p className="text-gray-500 text-sm">Supported: PDF, DOC, DOCX, TXT</p>
              <input
                id="fileInput"
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept=".txt,.pdf,.doc,.docx"
              />
            </div>

            {uploadProgress > 0 && (
              <div className="mt-4">
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 to-yellow-500" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p className="text-sm text-gray-300 mt-2">Uploading: {uploadProgress}%</p>
              </div>
            )}

            {/* Manual Input Option */}
            <div className="mt-8">
              <p className="text-gray-300 mb-4 text-center">Or paste your resume text:</p>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume content here..."
                className="w-full h-48 bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 resize-none"
              />
              <button
                onClick={() => analyzeResume(resumeText)}
                disabled={!resumeText.trim() || loading}
                className="w-full mt-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-medium hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 transition-all"
              >
                {loading ? "Analyzing..." : "Analyze Resume"}
              </button>
            </div>
          </motion.div>
        )}

        {/* Analyzing Step */}
        {step === "analyzing" && (
          <motion.div
            className="glass rounded-2xl p-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="inline-block">
              <div className="w-16 h-16 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin mb-4"></div>
            </div>
            <h3 className="text-white text-2xl font-semibold">Analyzing Your Resume...</h3>
            <p className="text-gray-400 mt-2">Our AI is reviewing your resume for quality, skills, and suggestions</p>
          </motion.div>
        )}

        {/* Results Step */}
        {step === "results" && analysis && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Extracted Text Preview */}
            {resumeText && (
              <motion.div className="glass rounded-2xl p-4">
                <h4 className="text-white font-bold mb-2">Extracted Resume Preview</h4>
                <div className="max-h-40 overflow-auto text-sm text-gray-200 bg-black/30 p-3 rounded">
                  <pre className="whitespace-pre-wrap">{resumeText.substring(0, 5000)}</pre>
                </div>
              </motion.div>
            )}
            {/* ATS Score Card */}
            <motion.div
              className="glass rounded-2xl p-8"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white text-2xl font-bold">ATS Score</h3>
                <FiBarChart2 className="text-orange-500" size={32} />
              </div>
              <div className="relative h-12 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-orange-500 to-yellow-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${analysis.atsScore}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
              <p className="text-white text-3xl font-bold mt-4">{analysis.atsScore}/100</p>
              <p className="text-gray-400 mt-2">
                {analysis.atsScore >= 80
                  ? "Excellent! Your resume is optimized for automated filters."
                  : analysis.atsScore >= 60
                  ? "Good, but there's room for improvement."
                  : "Consider making improvements for better ATS compatibility."}
              </p>
            </motion.div>

            {/* Skills Found */}
            {analysis.skills && analysis.skills.length > 0 && (
              <motion.div className="glass rounded-2xl p-8">
                <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <FiCheckCircle className="text-green-400" /> Skills Detected
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.skills.map((skill, idx) => (
                    <motion.span
                      key={idx}
                      className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm"
                      whileHover={{ scale: 1.05 }}
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Missing Keywords */}
            {analysis.missingKeywords && analysis.missingKeywords.length > 0 && (
              <motion.div className="glass rounded-2xl p-8">
                <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <FiAlertCircle className="text-yellow-400" /> Missing Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingKeywords.map((keyword, idx) => (
                    <motion.span
                      key={idx}
                      className="bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full text-sm"
                      whileHover={{ scale: 1.05 }}
                    >
                      {keyword}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Suggestions */}
            {analysis.suggestedImprovements && analysis.suggestedImprovements.length > 0 && (
              <motion.div className="glass rounded-2xl p-8">
                <h3 className="text-white text-xl font-bold mb-4">💡 Improvement Suggestions</h3>
                <ul className="space-y-3">
                  {analysis.suggestedImprovements.map((suggestion, idx) => (
                    <li key={idx} className="text-gray-300 flex gap-3">
                      <span className="text-orange-500 font-bold">{idx + 1}.</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Job Matching */}
            <motion.div className="glass rounded-2xl p-8">
              <h3 className="text-white text-xl font-bold mb-4">🎯 Match with Job Description</h3>
              <p className="text-gray-300 mb-4">Paste a job description to see how well your resume matches:</p>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job description here..."
                className="w-full h-32 bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 resize-none mb-4"
              />
              <button
                onClick={handleMatchWithJD}
                disabled={loading || !jobDescription.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-medium hover:shadow-lg disabled:opacity-50 transition-all"
              >
                {loading ? "Matching..." : "Check Match"}
              </button>
            </motion.div>

            <button
              onClick={() => {
                setStep("upload");
                setResumeText("");
                setAnalysis(null);
              }}
              className="w-full bg-white/10 border border-white/20 text-white py-3 rounded-lg font-medium hover:bg-white/20 transition-colors"
            >
              Analyze Another Resume
            </button>
          </motion.div>
        )}

        {/* Match Results */}
        {step === "match" && matchResult && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div className="glass rounded-2xl p-8">
              <h2 className="text-white text-2xl font-bold mb-6">Job Match Results</h2>

              {/* Match Percentage */}
              <div className="mb-8">
                <p className="text-gray-400 mb-2">Overall Match</p>
                <div className="relative h-16 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center"
                    initial={{ width: 0 }}
                    animate={{ width: `${matchResult.matchPercentage}%` }}
                    transition={{ duration: 1 }}
                  >
                    <span className="text-white font-bold text-2xl">{matchResult.matchPercentage}%</span>
                  </motion.div>
                </div>
              </div>

              {/* Matched Keywords */}
              {matchResult.matchedKeywords && matchResult.matchedKeywords.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-green-400 font-bold mb-3">✓ Keywords You Have</h3>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.matchedKeywords.map((keyword, idx) => (
                      <span key={idx} className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Keywords */}
              {matchResult.missingKeywords && matchResult.missingKeywords.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-red-400 font-bold mb-3">✗ Keywords You're Missing</h3>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.missingKeywords.map((keyword, idx) => (
                      <span key={idx} className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {matchResult.suggestions && matchResult.suggestions.length > 0 && (
                <div>
                  <h3 className="text-yellow-400 font-bold mb-3">💡 Suggestions</h3>
                  <ul className="space-y-2">
                    {matchResult.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="text-gray-300">• {suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>

            <button
              onClick={() => {
                setStep("upload");
                setResumeText("");
                setAnalysis(null);
                setMatchResult(null);
              }}
              className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-medium hover:shadow-lg hover:shadow-orange-500/25 transition-all"
            >
              Start Over
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default ResumeAnalyzer;
