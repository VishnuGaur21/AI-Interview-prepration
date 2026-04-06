import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCode, FiCheck, FiAlertCircle, FiEye, FiEyeOff } from "react-icons/fi";
import axios from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import toast from "react-hot-toast";

const CodingTest = () => {
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [difficulty, setDifficulty] = useState("");
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, [difficulty]);

  const fetchProblems = async () => {
    console.log("📋 Fetching coding problems...");
    setLoading(true);

    try {
      const params = difficulty ? { difficulty } : {};
      const response = await axios.get(API_PATHS.CODING.GET_PROBLEMS, { params });

      if (response.data.success) {
        console.log("✅ Problems fetched:", response.data.data.length);
        setProblems(response.data.data);
      }
    } catch (error) {
      console.error("❌ Problems fetch error:", error);
      toast.error("Failed to fetch problems");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem || !code.trim()) {
      toast.error("Please select a problem and write some code");
      return;
    }

    console.log("💻 Submitting code for problem:", selectedProblem.id);
    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.CODING.SUBMIT, {
        problemId: selectedProblem.id,
        code,
        language
      });

      if (response.data.success) {
        console.log("✅ Submission recorded");
        setResult(response.data.data);
        toast.success("Code submitted!");
      }
    } catch (error) {
      console.error("❌ Submission error:", error);
      toast.error(error.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <motion.div
        className="max-w-7xl mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2 flex items-center gap-3">
            <FiCode size={40} /> Coding Problems
          </h1>
          <p className="text-gray-300">Solve problems and improve your coding skills</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Problem List */}
          <motion.div
            className="lg:col-span-1 glass rounded-2xl border border-white/20 p-6 overflow-y-auto max-h-96 lg:max-h-screen"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white text-xl font-bold">Problems</h2>
              <div className="text-right">
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="bg-white/10 border border-white/20 text-white rounded px-2 py-1 text-sm"
                >
                  <option value="">All Levels</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p className="text-center text-gray-400">Loading...</p>
            ) : (
              <div className="space-y-2">
                {problems.map((problem) => (
                  <motion.button
                    key={problem.id}
                    onClick={() => {
                      setSelectedProblem(problem);
                      setCode("");
                      setResult(null);
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedProblem?.id === problem.id
                        ? "bg-orange-500/30 border border-orange-500"
                        : "bg-white/5 border border-white/10 hover:bg-white/10"
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-white font-semibold text-sm">{problem.number}. {problem.title}</p>
                    <span
                      className={`text-xs mt-1 inline-block px-2 py-0.5 rounded ${
                        problem.difficulty === "easy"
                          ? "bg-green-500/30 text-green-300"
                          : problem.difficulty === "medium"
                          ? "bg-yellow-500/30 text-yellow-300"
                          : "bg-red-500/30 text-red-300"
                      }`}
                    >
                      {problem.difficulty.toUpperCase()}
                    </span>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right: Editor and Result */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Problem Description */}
            {selectedProblem ? (
              <motion.div
                className="glass rounded-2xl border border-white/20 p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h3 className="text-white text-2xl font-bold mb-4">
                  {selectedProblem.number}. {selectedProblem.title}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 uppercase text-sm font-semibold mb-2">Description</p>
                    <p className="text-gray-300">{selectedProblem.description}</p>
                  </div>

                  {selectedProblem.examples && selectedProblem.examples.length > 0 && (
                    <div>
                      <p className="text-gray-400 uppercase text-sm font-semibold mb-2">Examples</p>
                      {selectedProblem.examples.map((ex, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/10 rounded p-3 mb-2">
                          <p className="text-green-400 text-sm"><strong>Input:</strong> {ex.input}</p>
                          <p className="text-green-400 text-sm"><strong>Output:</strong> {ex.output}</p>
                          {ex.explanation && (
                            <p className="text-gray-400 text-sm mt-1"><strong>Explanation:</strong> {ex.explanation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedProblem.constraints && (
                    <div>
                      <p className="text-gray-400 uppercase text-sm font-semibold mb-2">Constraints</p>
                      <ul className="space-y-1">
                        {selectedProblem.constraints.map((c, idx) => (
                          <li key={idx} className="text-gray-300 text-sm">• {c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                className="glass rounded-2xl border border-white/20 p-12 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <p className="text-gray-400">Select a problem to get started</p>
              </motion.div>
            )}

            {/* Code Editor */}
            {selectedProblem && (
              <motion.div
                className="glass rounded-2xl border border-white/20 p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-white text-lg font-bold">Solution</h3>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-white/10 border border-white/20 text-white rounded px-3 py-1"
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="csharp">C#</option>
                  </select>
                </div>

                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Write your solution here..."
                  className="w-full h-64 bg-slate-800 border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-sm placeholder-gray-500 focus:outline-none focus:border-orange-500 resize-none"
                />

                <button
                  onClick={handleSubmitCode}
                  disabled={loading || !code.trim()}
                  className="w-full mt-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? "Submitting..." : (
                    <>
                      <FiCode /> Submit Solution
                    </>
                  )}
                </button>
              </motion.div>
            )}

            {/* Result */}
            <AnimatePresence>
              {result && (
                <motion.div
                  className="glass rounded-2xl border border-white/20 p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    {result.verdict === "accepted" ? (
                      <>
                        <FiCheck className="text-green-500" size={28} />
                        <h3 className="text-green-400 text-xl font-bold">Accepted!</h3>
                      </>
                    ) : (
                      <>
                        <FiAlertCircle className="text-yellow-500" size={28} />
                        <h3 className="text-yellow-400 text-xl font-bold">Pending Review</h3>
                      </>
                    )}
                  </div>

                  {result.result && (
                    <div className="space-y-3 mb-6">
                      <div >
                        <p className="text-gray-400 text-sm">Status: <span className="text-white font-semibold">{result.result.status}</span></p>
                        <p className="text-gray-400 text-sm">Execution Time: <span className="text-white font-semibold">{result.result.executionTime}ms</span></p>
                        <p className="text-gray-400 text-sm">Memory: <span className="text-white font-semibold">{result.result.memory}MB</span></p>
                      </div>
                    </div>
                  )}

                  {result.aiAnalysis && (
                    <div className="bg-white/5 border border-white/10 rounded p-4 space-y-2">
                      <p className="text-white font-semibold">AI Code Analysis:</p>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">Code Quality</p>
                          <p className="text-orange-400 font-bold">{result.aiAnalysis.codeQuality}/100</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Efficiency</p>
                          <p className="text-orange-400 font-bold">{result.aiAnalysis.efficiency}/100</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Readability</p>
                          <p className="text-orange-400 font-bold">{result.aiAnalysis.readability}/100</p>
                        </div>
                      </div>
                      {result.aiAnalysis.suggestions && (
                        <div className="mt-3">
                          <p className="text-gray-400 text-sm">Suggestions:</p>
                          <ul className="space-y-1 mt-2">
                            {result.aiAnalysis.suggestions.slice(0, 3).map((s, idx) => (
                              <li key={idx} className="text-gray-300 text-sm">• {s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default CodingTest;
