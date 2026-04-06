import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../utils/axiosInstance'

const Card = ({ feature, onClick }) => (
  <div onClick={onClick} className="glass rounded-xl p-6 hover:shadow-lg cursor-pointer transition-all">
    <h3 className="text-lg font-semibold text-white mb-1">{feature.name}</h3>
    <p className="text-sm text-gray-300">{feature.description}</p>
  </div>
)

const FeatureCards = () => {
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    const fetchFeatures = async () => {
      try {
        const res = await axios.get('/debug/features')
        if (mounted && res.data?.data) setFeatures(res.data.data)
      } catch (err) {
        // If debug endpoint isn't present or fails, fall back to static minimal list
        console.error('Failed to load dynamic features:', err)
        if (mounted) setFeatures([
          { id: 'jarvis', name: 'Ask Jarvis', path: '/jarvis', description: 'Chat with Jarvis AI assistant' },
          { id: 'resume', name: 'Analyze Resume', path: '/resume', description: 'Upload and analyze your resume' },
          { id: 'coding', name: 'Start Coding Test', path: '/coding', description: 'Practice coding challenges' }
        ])
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchFeatures()
    return () => { mounted = false }
  }, [])

  if (loading) return null

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {features.map((f) => (
          <Card key={f.id} feature={f} onClick={() => navigate(f.path)} />
        ))}
      </div>
    </div>
  )
}

export default FeatureCards
