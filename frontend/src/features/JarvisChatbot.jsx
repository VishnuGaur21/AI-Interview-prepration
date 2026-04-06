import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSend, FiRefreshCcw, FiTrash2, FiMenu, FiX } from "react-icons/fi";
import axios from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import toast from "react-hot-toast";

const JarvisChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [showSessions, setShowSessions] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadSessions();
    // Start with a welcome message
    setMessages([
      {
        role: "assistant",
        content: "🤖 Hello! I'm JARVIS, your AI interview preparation assistant. How can I help you today? I can:\n\n• Answer interview questions\n• Suggest study plans\n• Review your coding solutions\n• Analyze resume content\n• Help with any interview prep topics",
        timestamp: new Date()
      }
    ]);
  }, []);

  const loadSessions = async () => {
    try {
      const response = await axios.get(API_PATHS.JARVIS.GET_SESSIONS);
      if (response.data.success) {
        setSessions(response.data.data);
      }
    } catch (error) {
      console.error("❌ Failed to load sessions:", error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    console.log("💬 Sending message:", input);

    // Add user message to UI
    const userMessage = { role: "user", content: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.JARVIS.CHAT, {
        message: input,
        sessionId: sessionId,
        context: { topic: "general" }
      });

      if (response.data.success) {
        console.log("✅ Jarvis response received");
        
        // Add assistant message
        const assistantMessage = {
          role: "assistant",
          content: response.data.data.response,
          timestamp: new Date()
        };
        setMessages((prev) => [...prev, assistantMessage]);

        // Update session ID
        if (!sessionId) {
          setSessionId(response.data.data.sessionId);
        }

        // Reload sessions
        await loadSessions();
        toast.success("Message sent!");
      }
    } catch (error) {
      console.error("❌ Chat error:", error);
      const status = error.response?.status;
      const msg = error.response?.data?.message || error.message || 'Failed to send message';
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
      
      // Remove the user message if it failed
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "🤖 Started a new chat! How can I help you?",
        timestamp: new Date()
      }
    ]);
    setSessionId(null);
    setInput("");
  };

  const loadSession = async (session) => {
    try {
      const response = await axios.get(API_PATHS.JARVIS.GET_SESSION(session.sessionId));
      if (response.data.success) {
        setMessages(response.data.data.messages || []);
        setSessionId(session.sessionId);
        setShowSessions(false);
        toast.success("Session loaded!");
      }
    } catch (error) {
      console.error("❌ Failed to load session:", error);
      toast.error("Failed to load session");
    }
  };

  const deleteSession = async (sessionIdToDelete) => {
    try {
      await axios.delete(API_PATHS.JARVIS.DELETE_SESSION(sessionIdToDelete));
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionIdToDelete));
      if (sessionId === sessionIdToDelete) {
        startNewChat();
      }
      toast.success("Session deleted!");
    } catch (error) {
      console.error("❌ Failed to delete session:", error);
      toast.error("Failed to delete session");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-4 gap-4 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      {/* Sessions Sidebar */}
      <motion.div
        className={`md:col-span-1 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20 ${
          showSessions ? "block" : "hidden md:block"
        }`}
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-white font-semibold">💬 Chats</h3>
          <button
            onClick={() => setShowSessions(false)}
            className="md:hidden text-white"
          >
            <FiX size={20} />
          </button>
        </div>

        <button
          onClick={startNewChat}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg mb-4 transition-colors"
        >
          + New Chat
        </button>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {sessions.map((session) => (
            <motion.div
              key={session.sessionId}
              className="p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer border border-white/10 transition-colors group"
              whileHover={{ scale: 1.02 }}
            >
              <div onClick={() => loadSession(session)}>
                <p className="text-white text-sm font-medium truncate">{session.title}</p>
                <p className="text-gray-400 text-xs">
                  {new Date(session.lastMessageAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSession(session.sessionId);
                }}
                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 mt-2 transition-opacity"
              >
                <FiTrash2 size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Chat Area */}
      <motion.div
        className="md:col-span-3 flex flex-col bg-white/10 backdrop-blur rounded-xl border border-white/20 overflow-hidden"
        initial={{ y: 300, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-yellow-500 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSessions(!showSessions)}
              className="md:hidden text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <FiMenu size={20} />
            </button>
            <div>
              <h2 className="text-white text-xl font-bold">🤖 JARVIS</h2>
              <p className="text-white/80 text-sm">AI Interview Prep Assistant</p>
            </div>
          </div>
          <button
            onClick={startNewChat}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
            title="New Chat"
          >
            <FiRefreshCcw size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div
                  className={`max-w-xs md:max-w-md lg:max-w-lg xl:max-w-xl px-4 py-2 rounded-lg ${
                    msg.role === "user"
                      ? "bg-orange-500 text-white"
                      : "bg-white/20 text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div
                className="flex gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-200"></div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="border-t border-white/20 p-4 bg-white/5">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask JARVIS anything..."
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 transition-colors"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
            >
              <FiSend size={20} />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default JarvisChatbot;
