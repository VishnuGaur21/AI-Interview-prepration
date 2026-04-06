import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Pages
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import InterviewPrep from './pages/InterviewPrep'

// Components
import Navbar from './components/Navbar'
import AdvancedJarvisChatbot from './components/AdvancedJarvisChatbot'

// New Features
import JarvisChatbot from './features/JarvisChatbot'
import ResumeAnalyzer from './features/ResumeAnalyzer'
import CodingTest from './features/CodingTest'
import Leaderboard from './features/Leaderboard'

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

const App = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/interview-prep/:id" 
          element={
            <ProtectedRoute>
              <InterviewPrep />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/interviewprep/:id" 
          element={
            <ProtectedRoute>
              <InterviewPrep />
            </ProtectedRoute>
          } 
        />

        {/* New Feature Routes */}
        <Route 
          path="/jarvis" 
          element={
            <ProtectedRoute>
              <div className="pt-20 pb-10 px-4 md:px-6 max-w-6xl mx-auto">
                <JarvisChatbot />
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/resume" 
          element={
            <ProtectedRoute>
              <div className="pt-20 pb-10 px-4 md:px-6 max-w-4xl mx-auto">
                <ResumeAnalyzer />
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/coding" 
          element={
            <ProtectedRoute>
              <div className="pt-20 pb-10 px-4 md:px-6">
                <CodingTest />
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/leaderboard" 
          element={
            <ProtectedRoute>
              <div className="pt-20 pb-10 px-4 md:px-6 max-w-6xl mx-auto">
                <Leaderboard />
              </div>
            </ProtectedRoute>
          } 
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <AdvancedJarvisChatbot />
      
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  )
}

export default App