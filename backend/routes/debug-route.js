import express from 'express'

const router = express.Router()

// Returns a list of available/new features for frontend integration
router.get('/features', (req, res) => {
  try {
    const features = [
      { id: 'jarvis', name: 'Ask Jarvis', path: '/jarvis', description: 'Chat with Jarvis AI assistant' },
      { id: 'resume', name: 'Analyze Resume', path: '/resume', description: 'Upload and analyze your resume' },
      { id: 'coding', name: 'Start Coding Test', path: '/coding', description: 'Practice coding challenges' },
      { id: 'github', name: 'GitHub Analyzer', path: '/github', description: 'Analyze your GitHub activity' },
      { id: 'interview', name: 'Interview Mode', path: '/interview', description: 'Voice & video mock interviews' }
    ]

    res.status(200).json({ success: true, data: features })
  } catch (err) {
    console.error('Debug route error:', err)
    res.status(500).json({ success: false, message: 'Failed to fetch features' })
  }
})

export default router
