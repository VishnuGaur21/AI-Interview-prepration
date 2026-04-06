import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FiX, FiTrendingUp, FiAlertCircle, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'

const SkillAnalysisModal = ({ sessions, onClose }) => {
  const skillsAnalysis = useMemo(() => {
    if (!sessions || sessions.length === 0) {
      return { topicsList: [], strengths: [], improvements: [], totalTopics: 0 }
    }

    const topicScores = {}
    const topicCounts = {}

    // Extract all topics and their scores
    sessions.forEach(session => {
      if (session.topicsToFocus) {
        const topics = session.topicsToFocus
          .split(',')
          .map(t => t.trim())
          .filter(t => t.length > 0)

        topics.forEach(topic => {
          if (!topicScores[topic]) {
            topicScores[topic] = { total: 0, count: 0, scores: [] }
            topicCounts[topic] = 0
          }
          topicCounts[topic]++

          // Add score if available
          if (session.score) {
            topicScores[topic].total += session.score
            topicScores[topic].count++
            topicScores[topic].scores.push(session.score)
          }
        })
      }
    })

    // Calculate averages
    const topicsList = Object.entries(topicScores).map(([topic, data]) => ({
      topic,
      avgScore: data.count > 0 ? Math.round(data.total / data.count) : 0,
      sessionsCount: topicCounts[topic],
      scores: data.scores,
      trend: data.scores.length > 1 
        ? data.scores[data.scores.length - 1] - data.scores[0] 
        : 0
    }))

    // Separate into strengths and improvements
    const strengths = topicsList
      .filter(t => t.avgScore >= 70)
      .sort((a, b) => b.avgScore - a.avgScore)

    const improvements = topicsList
      .filter(t => t.avgScore < 70)
      .sort((a, b) => a.avgScore - b.avgScore)

    return {
      topicsList: topicsList.sort((a, b) => b.avgScore - a.avgScore),
      strengths,
      improvements,
      totalTopics: topicsList.length
    }
  }, [sessions])

  const completedSessions = sessions.filter(s => s.completedAt)
  const completionRate = sessions.length > 0
    ? Math.round((completedSessions.length / sessions.length) * 100)
    : 0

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
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-cyan-600 p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-3xl font-bold text-white">Skill Analysis</h2>
            <p className="text-blue-100 text-sm mt-1">Track your progress across topics</p>
          </div>
          <motion.button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiX size={24} />
          </motion.button>
        </div>

        <div className="p-8">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <motion.div
              className="glass rounded-lg p-4 border border-blue-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-gray-400 text-sm mb-2">Total Topics Covered</div>
              <div className="text-3xl font-bold text-white">{skillsAnalysis.totalTopics}</div>
              <div className="text-xs text-gray-400 mt-2">from {sessions.length} sessions</div>
            </motion.div>

            <motion.div
              className="glass rounded-lg p-4 border border-green-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-gray-400 text-sm mb-2">Session Completion</div>
              <div className="text-3xl font-bold text-white">{completionRate}%</div>
              <div className="text-xs text-gray-400 mt-2">{completedSessions.length} of {sessions.length} completed</div>
            </motion.div>

            <motion.div
              className="glass rounded-lg p-4 border border-purple-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-gray-400 text-sm mb-2">Overall Progress</div>
              <div className="text-3xl font-bold text-white">
                {skillsAnalysis.totalTopics > 0
                  ? Math.round(
                      skillsAnalysis.topicsList.reduce((acc, t) => acc + t.avgScore, 0) /
                      skillsAnalysis.topicsList.length
                    )
                  : 0}%
              </div>
              <div className="text-xs text-gray-400 mt-2">Average across all topics</div>
            </motion.div>
          </div>

          {/* Strengths Section */}
          {skillsAnalysis.strengths.length > 0 && (
            <motion.div
              className="mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <FiCheck className="text-green-500" size={20} />
                <h3 className="text-xl font-semibold text-white">Strong Areas</h3>
                <span className="text-gray-400 text-sm">({skillsAnalysis.strengths.length})</span>
              </div>
              <div className="space-y-3">
                {skillsAnalysis.strengths.map((skill, index) => (
                  <motion.div
                    key={skill.topic}
                    className="glass rounded-lg p-4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{skill.topic}</h4>
                      <span className="text-green-400 font-bold">{skill.avgScore}%</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-green-500 to-emerald-500 h-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.avgScore}%` }}
                          transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{skill.sessionsCount} sessions</span>
                      {skill.trend > 0 && (
                        <span className="text-green-400">↑ {skill.trend} trend</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Improvement Areas Section */}
          {skillsAnalysis.improvements.length > 0 && (
            <motion.div
              className="mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <FiAlertCircle className="text-orange-500" size={20} />
                <h3 className="text-xl font-semibold text-white">Areas for Improvement</h3>
                <span className="text-gray-400 text-sm">({skillsAnalysis.improvements.length})</span>
              </div>
              <div className="space-y-3">
                {skillsAnalysis.improvements.map((skill, index) => (
                  <motion.div
                    key={skill.topic}
                    className="glass rounded-lg p-4 border border-orange-500/20"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{skill.topic}</h4>
                      <span className="text-orange-400 font-bold">{skill.avgScore}%</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-orange-500 to-yellow-500 h-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.avgScore}%` }}
                          transition={{ duration: 1, delay: 0.4 + index * 0.1 }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{skill.sessionsCount} sessions</span>
                      <span className="text-orange-400">Focus here for better results</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* No Topics Message */}
          {skillsAnalysis.totalTopics === 0 && (
            <motion.div
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <FiTrendingUp className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-400 text-lg">No skill data available yet</p>
              <p className="text-gray-500 text-sm mt-2">Complete interviews to build your skill analysis</p>
            </motion.div>
          )}

          {/* Close Button */}
          <motion.button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-lg font-semibold mt-8"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Close Analysis
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default SkillAnalysisModal
