import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMessageSquare, FiSend, FiX } from 'react-icons/fi'
import axios from '../utils/axiosInstance'
import { API_PATHS } from '../utils/apiPaths'

// Intelligent fallback responses based on question categorization
const getIntelligentFallbackResponse = (userInput) => {
  const input = userInput.toLowerCase().trim()
  
  // Greeting patterns
  if (/^(hi|hello|hey|greetings)/.test(input)) {
    return "👋 Hello! I'm your AI interview assistant. I can help you with:\n• Explaining interview concepts\n• Suggesting answers to interview questions\n• Providing behavioral interview tips\n• Resume and interview preparation advice\n\nWhat would you like help with?"
  }
  
  // Technical question patterns
  if (/algorithm|data structure|code|programming|async|promise|closure|scope|system design|api/.test(input)) {
    return "🔧 Great technical question!\n\n**My suggestion:**\n1. Define the problem clearly - what exactly are you trying to solve?\n2. Start with a simple approach, then optimize\n3. Walk through your solution with examples\n4. Mention time/space complexity if applicable\n5. Discuss edge cases and potential improvements\n\nWould you like me to explain a specific concept?"
  }
  
  // Behavioral question patterns
  if (/team|conflict|difficult|challenge|mistake|learned|achieved|failure|success|project/.test(input)) {
    return "👥 Behavioral questions are great for showing your soft skills!\n\n**Use the STAR method:**\n• **Situation** - Set the context\n• **Task** - What was your responsibility?\n• **Action** - What specific steps did you take?\n• **Result** - What was the outcome? Quantify if possible!\n\n💡 Tip: Focus on what YOU did, not your team. Be specific with numbers/percentages."
  }
  
  // Interview tips/preparation patterns
  if (/tip|prepare|practice|mock|advice|confident|nervous|stressed|how to|best way/.test(input)) {
    return "💪 Here are my interview preparation tips:\n\n✅ **Before the interview:**\n• Research the company and role thoroughly\n• Practice common questions (behavioral, technical)\n• Prepare questions to ask the interviewer\n• Get good sleep and eat breakfast\n\n✅ **During the interview:**\n• Smile and make eye contact\n• Listen carefully before answering\n• Think before you speak (5-10 seconds is OK)\n• Be enthusiastic about the role\n\n✅ **After the interview:**\n• Send a thank-you email within 24 hours\n• Mention specific topics you discussed"
  }
  
  // Resume/experience patterns
  if (/resume|cv|experience|background|skills|qualification|portfolio|github|project/.test(input)) {
    return "📄 Resume and Background Tips:\n\n✅ **Keep it focused:**\n• 1-2 pages maximum\n• Quantify your achievements (use numbers!)\n• Tailor it to the job description\n• Use action verbs (led, implemented, optimized)\n\n✅ **Highlight:**\n• Relevant projects and contributions\n• Technical skills matching the role\n• Impact metrics (efficiency %, users gained, revenue impact)\n\n💡 Be ready to discuss everything on your resume - interviewers will ask!"
  }
  
  // Default technical explanation fallback
  if (/explain|what is|how does|define|meaning/.test(input)) {
    return `📚 I'd love to explain that concept!\n\nCould you be more specific about what you'd like to understand? For example:\n• Specific coding concepts\n• Interview question techniques\n• Problem-solving approaches\n• Framework or technology\n\nThe more details you provide, the better I can help! 🎯`
  }
  
  // Default friendly response for other questions
  return `😊 That's a great question for interview prep!\n\nI can help you with:\n• **Technical concepts** - Algorithms, data structures, system design\n• **Behavioral answers** - How to structure STAR method responses\n• **Interview tips** - Preparation and confidence building\n• **Resume advice** - How to showcase your skills\n\nWhat specific area would you like help with? 🎯`
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { id: 1, text: "👋 Hi! I'm your AI interview coach. Ask me anything about interviews, technical concepts, behavioral questions, or interview prep!", sender: 'ai', timestamp: new Date() }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const userInput = input
    setInput('')
    setIsTyping(true)

    try {
      // First try the API endpoint
      const response = await axios.post(API_PATHS.AI.GENERATE_EXPLANATION, {
        question: userInput,
        context: 'interview_preparation'
      })

      const aiResponse = response.data.data?.explanation || response.data.data?.response
      
      if (aiResponse) {
        const aiMessage = {
          id: Date.now() + 1,
          text: aiResponse,
          sender: 'ai',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        throw new Error('No response content')
      }
    } catch (error) {
      console.error('Chatbot API error:', error)
      // Use intelligent fallback response
      const fallbackResponse = getIntelligentFallbackResponse(userInput)
      const aiMessage = {
        id: Date.now() + 1,
        text: fallbackResponse,
        sender: 'ai',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Chatbot Toggle Button */}
      <motion.button
        className="fixed bottom-6 right-6 bg-gradient-to-r from-orange-500 to-yellow-500 text-white p-4 rounded-full shadow-2xl hover:shadow-orange-500/25 z-50"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <FiMessageSquare size={24} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed bottom-24 right-6 w-96 h-[500px] glass rounded-2xl shadow-2xl z-40 flex flex-col"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                  <FiMessageSquare className="text-white" size={16} />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">AI Assistant</h3>
                  <p className="text-xs text-gray-300">Online</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.sender === 'user'
                        ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white'
                        : 'glass text-gray-100'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="glass p-3 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/20">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors"
                  disabled={isTyping}
                />
                <motion.button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white p-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiSend size={16} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Chatbot