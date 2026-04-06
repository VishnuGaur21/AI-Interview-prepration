import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiLogOut, FiUser, FiMenu, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'

const Navbar = () => {
  const [user, setUser] = useState(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Decode token to get user info (simple decode, in real app use jwt-decode)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser(payload)
      } catch (error) {
        localStorage.removeItem('token')
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <motion.nav
      className="glass sticky top-0 z-30 border-b border-white/20"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">J</span>
            </div>
            <span className="gradient-text font-bold text-xl hidden sm:inline">JARVIS</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-1">
            {user && (
              <>
                <Link 
                  to="/dashboard" 
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/jarvis" 
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  🤖 Jarvis
                </Link>
                <Link 
                  to="/resume" 
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  📄 Resume
                </Link>
                <Link 
                  to="/coding" 
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  💻 Coding
                </Link>
                <Link 
                  to="/leaderboard" 
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  🏆 Leaderboard
                </Link>
              </>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {user && (
              <>
                <div className="hidden sm:flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                    <FiUser className="text-white" size={16} />
                  </div>
                  <span className="text-sm font-medium hidden md:inline">{user.name || 'User'}</span>
                </div>
                <motion.button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-2 rounded-lg transition-colors text-sm"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiLogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </motion.button>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-white"
            >
              {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          className={`md:hidden ${isMenuOpen ? 'block' : 'hidden'}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: isMenuOpen ? 1 : 0, height: isMenuOpen ? 'auto' : 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="py-4 space-y-2 border-t border-white/10">
            {user && (
              <>
                <div className="flex items-center gap-3 px-4 py-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                    <FiUser className="text-white" size={16} />
                  </div>
                  <span className="text-sm font-medium">{user.name || 'User'}</span>
                </div>
                <Link 
                  to="/dashboard" 
                  className="block px-4 py-2 text-sm hover:bg-white/10 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/jarvis" 
                  className="block px-4 py-2 text-sm hover:bg-white/10 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  🤖 Jarvis Chat
                </Link>
                <Link 
                  to="/resume" 
                  className="block px-4 py-2 text-sm hover:bg-white/10 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  📄 Resume Analyzer
                </Link>
                <Link 
                  to="/coding" 
                  className="block px-4 py-2 text-sm hover:bg-white/10 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  💻 Coding Test
                </Link>
                <Link 
                  to="/leaderboard" 
                  className="block px-4 py-2 text-sm hover:bg-white/10 rounded-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  🏆 Leaderboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout()
                    setIsMenuOpen(false)
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                >
                  <FiLogOut size={16} />
                  Logout
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </motion.nav>
  )
}

export default Navbar