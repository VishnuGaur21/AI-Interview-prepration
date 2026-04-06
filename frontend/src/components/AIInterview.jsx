import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiMic, FiMicOff, FiPlay, FiPause, FiSkipForward, FiCheck, FiX as FiXIcon } from 'react-icons/fi'
import { API_PATHS } from '../utils/apiPaths'
import axios from '../utils/axiosInstance'
import toast from 'react-hot-toast'

const AIInterview = ({ session, onClose, onComplete }) => {
  // useState hooks MUST come first
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState([])
  const [isRecording, setIsRecording] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [finalScore, setFinalScore] = useState(0)
  const [answerInput, setAnswerInput] = useState('')
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [micSupported, setMicSupported] = useState(true)
  
  // Refs for audio recording
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const streamRef = useRef(null)
  const recognitionRef = useRef(null)
  
  // Initialize SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'
      
      recognitionRef.current.onstart = () => {
        setIsTranscribing(true)
      }
      
      recognitionRef.current.onresult = (event) => {
        let interimTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            setAnswerInput(prev => prev + transcript + ' ')
          } else {
            interimTranscript += transcript
          }
        }
        if (interimTranscript) {
          setAnswerInput(prev => prev.replace(/\s+$/, '') + ' ' + interimTranscript)
        }
      }
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        if (event.error === 'no-speech') {
          toast.error('No speech detected. Please try again.')
        } else if (event.error === 'not-allowed') {
          toast.error('Microphone permission denied')
        } else {
          toast.error('Speech recognition error: ' + event.error)
        }
        setIsTranscribing(false)
      }
      
      recognitionRef.current.onend = () => {
        setIsTranscribing(false)
      }
    }
    
    // Check mic support
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicSupported(false)
    }
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  // Add null checks
  if (!session) {
    return null;
  }

  const questions = session.questions || []

  // If no questions available, show message
  if (questions.length === 0) {
    return (
      <motion.div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="glass rounded-2xl max-w-2xl w-full p-8 text-center"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <h2 className="text-2xl font-bold text-white mb-4">No Questions Available</h2>
          <p className="text-gray-300 mb-6">Please generate questions for this session first.</p>
          <motion.button
            onClick={onClose}
            className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Go Back
          </motion.button>
        </motion.div>
      </motion.div>
    )
  }

  const handleMicToggle = async () => {
    if (!micSupported) {
      toast.error('Microphone is not supported on this device')
      return
    }

    if (isRecording) {
      // Stop recording
      setIsRecording(false)
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop()
      }
    } else {
      // Start recording
      try {
        // Request microphone access
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: { 
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true 
          } 
        })
        streamRef.current = stream
        setIsRecording(true)
        
        // Start speech recognition
        if (recognitionRef.current) {
          audioChunksRef.current = []
          recognitionRef.current.start()
        }
        
        // Optional: Setup MediaRecorder for audio backup
        const mediaRecorder = new MediaRecorder(stream)
        mediaRecorderRef.current = mediaRecorder
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data)
          }
        }
        
        mediaRecorder.onstop = () => {
          // Audio recording stopped - speech recognition handles transcript
          stream.getTracks().forEach(track => track.stop())
        }
        
        mediaRecorder.start()
        toast.success('Recording started. Speak now!')
      } catch (error) {
        console.error('Microphone error:', error)
        if (error.name === 'NotAllowedError') {
          toast.error('Microphone permission denied. Please allow access and try again.')
        } else if (error.name === 'NotFoundError') {
          toast.error('No microphone found on this device')
        } else if (error.name === 'NotSupportedError') {
          toast.error('Secure context required (HTTPS or localhost)')
        } else {
          toast.error('Microphone error: ' + error.message)
        }
        setMicSupported(false)
      }
    }
  }

  const handleAnswer = async (answer) => {
    if (!answer.trim()) {
      toast.error('Please enter your answer')
      return
    }

    const currentQ = questions[currentQuestion]
    if (!currentQ) return

    const newAnswers = [...answers, { question: currentQ, answer, timestamp: new Date() }]
    setAnswers(newAnswers)
    setAnswerInput('') // Clear input after submitting

    // Get AI feedback
    setLoading(true)
    try {
      const res = await axios.post(API_PATHS.AI.GENERATE_FEEDBACK, {
        question: currentQ.question || currentQ,
        answer: answer
      })
      const feedbackData = res.data?.data?.feedback || res.data?.data || res.data
      setFeedback(feedbackData)
      // Update last answer with score
      newAnswers[newAnswers.length - 1].score = feedbackData?.score || 7
      setAnswers([...newAnswers])
      toast.success('Feedback generated!')
    } catch (error) {
      console.error('Failed to get feedback:', error)
      const fallbackFeedback = {
        score: 7,
        strengths: ['Good attempt', 'Showed effort'],
        improvements: ['Could be more detailed', 'Consider adding examples'],
        overall: 'Keep practicing!'
      }
      setFeedback(fallbackFeedback)
      newAnswers[newAnswers.length - 1].score = 7
      setAnswers([...newAnswers])
    } finally {
      setLoading(false)
    }
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
      setFeedback(null)
    } else {
      // Calculate final score
      const avgScore = answers.reduce((acc, ans) => acc + (ans.score || 7), 0) / answers.length
      setFinalScore(Math.round(avgScore))
      setShowResults(true)
    }
  }

  const completeInterview = async () => {
    try {
      await axios.put(API_PATHS.SESSIONS.UPDATE(session._id), {
        answers,
        completedAt: new Date(),
        score: finalScore
      })
      toast.success('Interview completed!')
      onComplete()
    } catch (error) {
      console.error('Failed to save interview:', error)
      toast.error('Failed to save interview results')
    }
  }

  if (showResults) {
    return (
      <motion.div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="glass rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <div className="p-8">
            <div className="text-center mb-8">
              <motion.div
                className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <FiCheck className="text-white" size={32} />
              </motion.div>
              <h2 className="text-3xl font-bold gradient-text mb-2">Interview Complete!</h2>
              <div className="text-6xl font-bold text-white mb-4">{finalScore}/10</div>
              <p className="text-gray-300">Great job! Here's your performance summary.</p>
            </div>

            <div className="space-y-4 mb-8">
              {answers.map((answer, index) => (
                <motion.div
                  key={index}
                  className="glass rounded-lg p-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <h4 className="font-semibold text-white mb-2">Question {index + 1}</h4>
                  <p className="text-sm text-gray-300 mb-2">
                    {typeof answer.question === 'string' ? answer.question : answer.question?.question || 'N/A'}
                  </p>
                  <div className="text-sm text-gray-400">
                    <strong>Your answer:</strong> {answer.answer || 'No answer provided'}
                  </div>
                  {answer.score && (
                    <div className="text-sm text-gray-300 mt-2">
                      <strong>Score:</strong> {answer.score}/10
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            <div className="flex gap-4">
              <motion.button
                onClick={completeInterview}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-6 rounded-lg font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Save Results
              </motion.button>
              <motion.button
                onClick={onClose}
                className="flex-1 glass text-white py-3 px-6 rounded-lg font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Close
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="glass rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/20">
          <div>
            <h2 className="text-2xl font-bold gradient-text">🎯 Mock Interview Session</h2>
            <p className="text-gray-300">Question {currentQuestion + 1} of {questions.length}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        <div className="p-6">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-orange-500 to-yellow-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Current Question */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              className="mb-8"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass rounded-xl p-6 mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-lg">AI</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {questions[currentQuestion]?.question}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {questions[currentQuestion]?.tags?.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-white/10 text-sm text-gray-300 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Answer Input */}
              <div className="glass rounded-xl p-6">
                <div className="flex items-start gap-4 mb-4">
                  <button
                    onClick={handleMicToggle}
                    disabled={!micSupported}
                    title={micSupported ? (isRecording ? 'Stop recording' : 'Start voice recording') : 'Microphone not supported'}
                    className={`p-4 rounded-full transition-all flex-shrink-0 ${
                      isRecording
                        ? 'bg-red-500 animate-pulse'
                        : micSupported
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105'
                        : 'bg-gray-500 cursor-not-allowed opacity-50'
                    }`}
                  >
                    {isRecording ? <FiMicOff className="text-white" size={24} /> : <FiMic className="text-white" size={24} />}
                  </button>
                  <div className="flex-1">
                    <textarea
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      placeholder="Type your answer here or use voice recording..."
                      disabled={isTranscribing}
                      className="w-full bg-white/10 border border-white/20 rounded-lg p-4 text-white placeholder-gray-400 resize-none focus:border-orange-500 focus:outline-none transition-colors disabled:opacity-60"
                      rows={4}
                    />
                    {isTranscribing && (
                      <p className="text-sm text-green-400 mt-2">🎯 Listening... Speak now</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <motion.button
                    onClick={() => handleAnswer(answerInput)}
                    disabled={!answerInput.trim() || loading || isTranscribing}
                    className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                      answerInput.trim() && !loading && !isTranscribing
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:scale-105'
                        : 'bg-white/20 text-gray-400 cursor-not-allowed'
                    }`}
                    whileHover={answerInput.trim() && !loading && !isTranscribing ? { scale: 1.05 } : {}}
                    whileTap={answerInput.trim() && !loading && !isTranscribing ? { scale: 0.95 } : {}}
                  >
                    {loading ? 'Getting Feedback...' : 'Submit Answer'}
                  </motion.button>
                  <motion.button
                    onClick={() => setAnswerInput('')}
                    disabled={isRecording || isTranscribing}
                    className="px-6 py-3 rounded-lg font-semibold bg-white/10 text-gray-300 hover:bg-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Clear
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Feedback */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                className="glass rounded-xl p-6 mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <FiCheck className="text-green-400" />
                  AI Feedback
                </h4>
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-300">Score: </span>
                    <span className="text-lg font-bold text-white">{feedback.score}/10</span>
                  </div>
                  <div>
                    <h5 className="text-sm font-semibold text-green-400 mb-2">Strengths:</h5>
                    <ul className="text-sm text-gray-300 space-y-1">
                      {feedback.strengths?.map((strength, index) => (
                        <li key={index}>• {strength}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="text-sm font-semibold text-orange-400 mb-2">Areas for Improvement:</h5>
                    <ul className="text-sm text-gray-300 space-y-1">
                      {feedback.improvements?.map((improvement, index) => (
                        <li key={index}>• {improvement}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-4 border-t border-white/20">
                    <p className="text-sm text-gray-300 italic">"{feedback.overall}"</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          <div className="flex justify-between items-center">
            <motion.button
              onClick={nextQuestion}
              disabled={!feedback && answers.length <= currentQuestion}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                feedback || answers.length > currentQuestion
                  ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white hover:scale-105'
                  : 'bg-white/20 text-gray-400 cursor-not-allowed'
              }`}
              whileHover={feedback || answers.length > currentQuestion ? { scale: 1.05 } : {}}
              whileTap={feedback || answers.length > currentQuestion ? { scale: 0.95 } : {}}
            >
              {currentQuestion < questions.length - 1 ? 'Next Question' : 'Complete Interview'}
              <FiSkipForward className="inline ml-2" size={16} />
            </motion.button>

            <div className="text-sm text-gray-400">
              {answers.length}/{questions.length} answered
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default AIInterview