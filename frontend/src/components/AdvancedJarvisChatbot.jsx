import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSend, FiX, FiCopy, FiCheck, FiRefreshCw, FiThumbsUp, FiThumbsDown } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import axios from '../utils/axiosInstance'
import { API_PATHS } from '../utils/apiPaths'
import toast from 'react-hot-toast'

const AdvancedJarvisChatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [showGreeting, setShowGreeting] = useState(true)
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hey! I'm Jarvis, your AI interview assistant powered by advanced AI. I'm here to help with:\n\n💼 **Behavioral** - Tell me about yourself, strengths, conflicts\n💻 **Technical** - React, Node.js, DSA, Databases, Python, System Design\n📝 **Resume & Projects** - How to present your work\n🎯 **Strategies** - Interview tips and confidence building\n\nWhat can I help you with today?",
      sender: 'jarvis',
      timestamp: new Date(),
      isMarkdown: true,
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [streamingText, setStreamingText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingText])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Simulate streaming response
  const streamResponse = (text) => {
    return new Promise((resolve) => {
      let index = 0
      const interval = setInterval(() => {
        if (index < text.length) {
          setStreamingText(prev => prev + text[index])
          index++
        } else {
          clearInterval(interval)
          resolve()
        }
      }, 5) // Adjust speed of streaming
    })
  }

  // Handle sending message
  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
      isMarkdown: false,
    }

    setMessages((prev) => [...prev, userMessage])
    const userInput = input
    setInput('')
    setIsLoading(true)
    setStreamingText('')

    try {
      // Call enhanced Jarvis API
      const response = await axios.post(API_PATHS.AI.JARVIS_CHAT, {
        message: userInput,
        conversationHistory: messages,
      })

      if (response.data.success) {
        await streamResponse(response.data.data.message)
        
        const jarvisMessage = {
          id: Date.now() + 1,
          text: streamingText,
          sender: 'jarvis',
          timestamp: new Date(),
          isMarkdown: true,
          rating: null,
        }
        setMessages((prev) => [...prev, { 
          ...jarvisMessage, 
          text: response.data.data.message 
        }])
        setStreamingText('')
      } else {
        throw new Error(response.data.message || 'Failed to get response')
      }
    } catch (error) {
      console.error('❌ Jarvis Error:', error)
      const errorMessage = {
        id: Date.now() + 1,
        text: '❌ Oops! I encountered an error. Please try again.',
        sender: 'jarvis',
        timestamp: new Date(),
        isMarkdown: false,
      }
      setMessages((prev) => [...prev, errorMessage])
      toast.error('Failed to get response from Jarvis')
      setStreamingText('')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle keyboard
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  // Copy to clipboard
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success('Copied!')
  }

  // Clear chat
  const clearChat = () => {
    setMessages([
      {
        id: 1,
        text: "👋 Chat cleared! Ready for a fresh start. What would you like help with?",
        sender: 'jarvis',
        timestamp: new Date(),
        isMarkdown: true,
      },
    ])
    toast.success('Chat cleared')
  }

  // Rate message (future feature for feedback)
  const rateMessage = (id, rating) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, rating } : msg
      )
    )
  }

  // Custom markdown components for better formatting
  const MarkdownComponents = {
    code: ({ node, inline, className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || '')
      const language = match ? match[1] : ''
      return !inline && language ? (
        <SyntaxHighlighter
          style={atomOneDark}
          language={language}
          className="rounded-lg my-2 text-sm"
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      ) : (
        <code className="bg-gray-800 text-orange-400 px-2 py-1 rounded text-sm" {...props}>
          {children}
        </code>
      )
    },
    h1: ({ children }) => (
      <h1 className="text-2xl font-bold text-white mt-4 mb-2">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-xl font-bold text-blue-400 mt-3 mb-2">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-lg font-semibold text-cyan-400 mt-2 mb-1">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-gray-200 mb-2 leading-6">{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-gray-200 mb-2 space-y-1">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-gray-200 mb-2 space-y-1">{children}</ol>
    ),
    li: ({ children }) => (
      <li className="ml-2">{children}</li>
    ),
    strong: ({ children }) => (
      <strong className="font-bold text-white">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-gray-300">{children}</em>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-2">
        {children}
      </blockquote>
    ),
  }

  const handleChatButtonClick = () => {
    if (!isOpen && showGreeting) {
      toast.success('👋 Hi! I am Jarvis, your AI assistant!', {
        duration: 3,
        icon: '🤖',
        style: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '10px',
        },
      })
      setShowGreeting(false)
    }
    setIsOpen(!isOpen)
  }

  return (
    <>
      {/* Chat Button */}
      <motion.button
        onClick={handleChatButtonClick}
        className="fixed bottom-6 right-6 z-40 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-lg flex items-center justify-center text-white hover:shadow-xl transition-shadow"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <FiX size={28} />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ opacity: 0, rotate: -20 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -20 }} className="flex items-center gap-2 text-2xl">
              🤖
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-24 right-6 w-96 h-screen max-h-[600px] bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex justify-between items-center">
              <div>
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  🤖 Jarvis AI
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">ChatGPT-Advanced</span>
                </h3>
                <p className="text-blue-100 text-xs">Powered by Gemini</p>
              </div>
              <div className="flex gap-2">
                <motion.button
                  onClick={clearChat}
                  className="hover:bg-white/20 p-2 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  title="Clear chat"
                >
                  <FiRefreshCw size={18} className="text-white" />
                </motion.button>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-white/20 p-2 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                >
                  <FiX size={18} className="text-white" />
                </motion.button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-800">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-3 rounded-lg ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-700 text-gray-100 rounded-bl-none'
                    }`}
                  >
                    {message.isMarkdown ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown components={MarkdownComponents}>
                          {message.text}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-sm leading-5">{message.text}</p>
                    )}

                    {/* Message Actions */}
                    {message.sender === 'jarvis' && (
                      <div className="flex gap-2 mt-2 justify-between items-center">
                        <div className="flex gap-1">
                          <motion.button
                            onClick={() => copyToClipboard(message.text, message.id)}
                            className="hover:bg-white/20 p-1 rounded transition-colors"
                            whileHover={{ scale: 1.15 }}
                            title="Copy"
                          >
                            {copiedId === message.id ? (
                              <FiCheck size={14} />
                            ) : (
                              <FiCopy size={14} />
                            )}
                          </motion.button>
                        </div>
                        {/* Rating buttons */}
                        <div className="flex gap-1">
                          <motion.button
                            onClick={() => rateMessage(message.id, 'up')}
                            className={`p-1 rounded transition-colors ${
                              message.rating === 'up' ? 'bg-green-600' : 'hover:bg-white/20'
                            }`}
                            whileHover={{ scale: 1.15 }}
                            title="Helpful"
                          >
                            <FiThumbsUp size={14} />
                          </motion.button>
                          <motion.button
                            onClick={() => rateMessage(message.id, 'down')}
                            className={`p-1 rounded transition-colors ${
                              message.rating === 'down' ? 'bg-red-600' : 'hover:bg-white/20'
                            }`}
                            whileHover={{ scale: 1.15 }}
                            title="Not helpful"
                          >
                            <FiThumbsDown size={14} />
                          </motion.button>
                        </div>
                      </div>
                    )}

                    <div className="text-xs text-gray-400 mt-1 opacity-60">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Streaming text */}
              {streamingText && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="max-w-xs px-4 py-3 rounded-lg bg-gray-700 text-gray-100 rounded-bl-none">
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown components={MarkdownComponents}>
                        {streamingText}
                      </ReactMarkdown>
                    </div>
                    <motion.span
                      animate={{ opacity: [0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="inline-block w-2 h-4 bg-gray-400 ml-1"
                    />
                  </div>
                </motion.div>
              )}

              {/* Loading indicator */}
              {isLoading && !streamingText && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="px-4 py-3 rounded-lg bg-gray-700 rounded-bl-none">
                    <div className="flex gap-1">
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6 }}
                        className="w-2 h-2 bg-blue-400 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }}
                        className="w-2 h-2 bg-blue-400 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                        className="w-2 h-2 bg-blue-400 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-gray-800 border-t border-gray-700 p-4 space-y-2">
              {/* Quick suggestions */}
              {messages.length === 1 && (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {[
                    '💼 Behavioral prep',
                    '💻 Technical help',
                    '📝 Resume tips',
                    '🎯 Interview tips',
                  ].map((suggestion, idx) => (
                    <motion.button
                      key={idx}
                      onClick={() => {
                        setInput(suggestion.split(' ').slice(1).join(' '))
                        inputRef.current?.focus()
                      }}
                      className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-100 px-3 py-2 rounded transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about interviews, coding, or career prep..."
                  className="flex-1 bg-gray-700 text-white text-sm border border-gray-600 rounded-lg px-3 py-2 placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none max-h-24"
                  rows="1"
                />
                <motion.button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white p-2 rounded-lg transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiSend size={18} />
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default AdvancedJarvisChatbot
