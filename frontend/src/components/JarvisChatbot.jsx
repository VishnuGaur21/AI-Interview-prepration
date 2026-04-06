import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMessageSquare, FiSend, FiX, FiCopy, FiCheck } from 'react-icons/fi'
import axios from '../utils/axiosInstance'
import { API_PATHS } from '../utils/apiPaths'
import toast from 'react-hot-toast'

const JarvisChatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hey! I'm Jarvis, your AI interview assistant. I'm here to help with interview prep, technical concepts, behavioral questions, and more. What can I help you with today?",
      sender: 'jarvis',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const messagesEndRef = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Handle sending message
  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const userInput = input
    setInput('')
    setIsLoading(true)

    try {
      // Call Jarvis API
      const response = await axios.post(API_PATHS.AI.JARVIS_CHAT, {
        message: userInput,
        conversationHistory: messages,
      })

      if (response.data && response.data.success) {
        // Support different backend shapes: prefer `response`, then `message`, then raw data
        const text = response.data.data?.response || response.data.data?.message || response.data.data || response.data.message || 'Jarvis did not return a response.'
        const jarvisMessage = {
          id: Date.now() + 1,
          text,
          sender: 'jarvis',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, jarvisMessage])
      } else {
        const text = response.data?.message || 'Jarvis did not return a response.'
        const jarvisMessage = {
          id: Date.now() + 1,
          text,
          sender: 'jarvis',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, jarvisMessage])
      }
    } catch (error) {
      console.error('❌ Jarvis Error:', error)
      // Soft fallback message shown inline; avoid alarming toast
      const fallback = 'Jarvis is starting... please try again in a moment. Meanwhile: try asking about interview tips or behavioral questions.'
      const errorMessage = {
        id: Date.now() + 1,
        text: fallback,
        sender: 'jarvis',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  // Copy message to clipboard
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success('Copied to clipboard!')
  }

  // Clear chat
  const clearChat = () => {
    setMessages([
      {
        id: 1,
        text: "👋 Hey! I'm Jarvis, your AI interview assistant. I'm here to help with interview prep, technical concepts, behavioral questions, and more. What can I help you with today?",
        sender: 'jarvis',
        timestamp: new Date(),
      },
    ])
    toast.success('Chat cleared!')
  }

  return (
    <>
      {/* Jarvis Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-blue-600/50 flex items-center justify-center z-40 transition-all hover:scale-110"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <FiMessageSquare size={28} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed bottom-24 right-6 w-96 max-w-[90vw] h-[600px] bg-gray-900 rounded-2xl shadow-2xl z-50 flex flex-col border border-gray-700"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <span className="font-bold text-blue-600">J</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Jarvis</h3>
                  <p className="text-xs text-blue-100">AI Interview Assistant</p>
                </div>
              </div>
              <div className="flex gap-2">
                <motion.button
                  onClick={clearChat}
                  className="text-white hover:bg-blue-700 p-2 rounded-lg transition-colors text-xs"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Clear chat"
                >
                  Clear
                </motion.button>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-blue-700 p-2 rounded-lg transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiX size={18} />
                </motion.button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-800">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className={`max-w-xs group relative ${
                      message.sender === 'user'
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-3xl rounded-tr-sm px-4 py-3'
                        : 'bg-gray-700 text-gray-100 rounded-3xl rounded-tl-sm px-4 py-3'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {message.text}
                    </p>

                    {/* Copy button for Jarvis messages */}
                    {message.sender === 'jarvis' && (
                      <motion.button
                        onClick={() => copyToClipboard(message.text, message.id)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-gray-600 hover:bg-gray-500 p-1 rounded transition-all"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {copiedId === message.id ? (
                          <FiCheck size={14} className="text-green-400" />
                        ) : (
                          <FiCopy size={14} />
                        )}
                      </motion.button>
                    )}

                    <p className="text-xs opacity-70 mt-1 text-right">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {isLoading && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="bg-gray-700 text-gray-100 rounded-3xl rounded-tl-sm px-4 py-3">
                    <div className="flex space-x-2">
                      <motion.div
                        className="w-2 h-2 bg-gray-400 rounded-full"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6 }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-gray-400 rounded-full"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-gray-400 rounded-full"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask Jarvis..."
                  className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  disabled={isLoading}
                />
                <motion.button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiSend size={18} />
                </motion.button>
              </div>
              <p className="text-xs text-gray-400 mt-2">💡 Tip: Ask about interview prep, technical concepts, or behavioral questions!</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default JarvisChatbot
