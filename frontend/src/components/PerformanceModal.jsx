import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { FiX, FiTrendingUp, FiAward, FiCalendar, FiCheckCircle, FiBarChart2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

const PerformanceModal = ({ sessions, onClose }) => {
  const performanceData = useMemo(() => {
    if (!sessions || sessions.length === 0) {
      return {
        totalSessions: 0,
        completedSessions: 0,
        totalAnswered: 0,
        avgScore: 0,
        bestScore: 0,
        worstScore: 0,
        scoreDistribution: [],
        sessionTimeline: [],
        scoreAttempts: []
      }
    }

    const completedSessions = sessions.filter(s => s.completedAt && s.score)
    const totalAnswered = sessions.reduce((acc, s) => acc + (s.answers?.length || 0), 0)
    const scores = completedSessions.map(s => s.score).filter(s => s)
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
    const bestScore = scores.length > 0 ? Math.max(...scores) : 0
    const worstScore = scores.length > 0 ? Math.min(...scores) : 0

    // Score distribution (group into buckets)
    const distribution = {
      '0-2': scores.filter(s => s <= 2).length,
      '3-4': scores.filter(s => s > 2 && s <= 4).length,
      '5-6': scores.filter(s => s > 4 && s <= 6).length,
      '7-8': scores.filter(s => s > 6 && s <= 8).length,
      '9-10': scores.filter(s => s > 8).length
    }

    const scoreDistribution = [
      { range: '0-2', count: distribution['0-2'], percentage: scores.length > 0 ? (distribution['0-2'] / scores.length * 100).toFixed(1) : 0 },
      { range: '3-4', count: distribution['3-4'], percentage: scores.length > 0 ? (distribution['3-4'] / scores.length * 100).toFixed(1) : 0 },
      { range: '5-6', count: distribution['5-6'], percentage: scores.length > 0 ? (distribution['5-6'] / scores.length * 100).toFixed(1) : 0 },
      { range: '7-8', count: distribution['7-8'], percentage: scores.length > 0 ? (distribution['7-8'] / scores.length * 100).toFixed(1) : 0 },
      { range: '9-10', count: distribution['9-10'], percentage: scores.length > 0 ? (distribution['9-10'] / scores.length * 100).toFixed(1) : 0 }
    ]

    // Session timeline (sorted by date)
    const sessionTimeline = sessions
      .filter(s => s.completedAt)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 10) // Last 10 sessions
      .map((session, index) => ({
        ...session,
        position: index,
        formattedDate: new Date(session.completedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
      }))

    return {
      totalSessions: sessions.length,
      completedSessions: completedSessions.length,
      totalAnswered,
      avgScore,
      bestScore,
      worstScore,
      scoreDistribution,
      sessionTimeline,
      scoreAttempts: scores,
      completionRate: sessions.length > 0 ? Math.round((completedSessions.length / sessions.length) * 100) : 0
    }
  }, [sessions])

  const getBestSession = () => {
    const sessionWithBestScore = sessions.find(s => s.score === performanceData.bestScore)
    return sessionWithBestScore
      ? `${sessionWithBestScore.role} (${performanceData.bestScore}/10)`
      : 'N/A'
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
        <div className="sticky top-0 bg-gradient-to-r from-green-600 to-emerald-600 p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-3xl font-bold text-white">Performance Analytics</h2>
            <p className="text-green-100 text-sm mt-1">Your interview preparation insights</p>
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
          {/* Main Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <motion.div
              className="glass rounded-lg p-4 border border-green-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-gray-400 text-sm mb-2">Sessions Completed</div>
              <div className="text-3xl font-bold text-white">{performanceData.completedSessions}</div>
              <div className="text-xs text-gray-400 mt-2">{performanceData.completionRate}% completion rate</div>
            </motion.div>

            <motion.div
              className="glass rounded-lg p-4 border border-blue-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-gray-400 text-sm mb-2">Average Score</div>
              <div className="text-3xl font-bold text-white">{performanceData.avgScore}/10</div>
              <div className="text-xs text-gray-400 mt-2">Across all attempts</div>
            </motion.div>

            <motion.div
              className="glass rounded-lg p-4 border border-purple-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-gray-400 text-sm mb-2">Best Score</div>
              <div className="text-3xl font-bold text-white">{performanceData.bestScore}/10</div>
              <div className="text-xs text-gray-400 mt-2">{getBestSession()}</div>
            </motion.div>

            <motion.div
              className="glass rounded-lg p-4 border border-yellow-500/30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-gray-400 text-sm mb-2">Total Questions</div>
              <div className="text-3xl font-bold text-white">{performanceData.totalAnswered}</div>
              <div className="text-xs text-gray-400 mt-2">Answered across sessions</div>
            </motion.div>
          </div>

          {/* Score Distribution */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <FiBarChart2 className="text-green-500" size={20} />
              <h3 className="text-xl font-semibold text-white">Score Distribution</h3>
            </div>

            {performanceData.scoreDistribution.length > 0 ? (
              <div className="space-y-4">
                {performanceData.scoreDistribution.map((item, index) => (
                  <motion.div
                    key={item.range}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-300">{item.range} Score</span>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{item.count}</span>
                        <span className="text-gray-400 text-sm">({item.percentage}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className={`h-full ${
                          item.range === '9-10'
                            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                            : item.range === '7-8'
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                            : item.range === '5-6'
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                            : 'bg-gradient-to-r from-orange-500 to-red-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-6">No score data available</p>
            )}
          </motion.div>

          {/* Recent Sessions */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <FiCalendar className="text-blue-500" size={20} />
              <h3 className="text-xl font-semibold text-white">Recent Sessions</h3>
              <span className="text-gray-400 text-sm">({performanceData.sessionTimeline.length})</span>
            </div>

            {performanceData.sessionTimeline.length > 0 ? (
              <div className="space-y-3">
                {performanceData.sessionTimeline.map((session, index) => (
                  <motion.div
                    key={session._id}
                    className="glass rounded-lg p-4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.08 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-white font-semibold">{session.role}</span>
                          <span className="text-gray-400 text-sm">
                            {session.experience}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400">
                          {session.formattedDate}
                        </div>
                        {session.topicsToFocus && (
                          <div className="text-xs text-gray-500 mt-1">
                            Topics: {session.topicsToFocus}
                          </div>
                        )}
                      </div>

                      <div className="text-right flex items-center gap-4">
                        {session.score && (
                          <div className="text-center">
                            <div className="text-2xl font-bold text-white">
                              {session.score}/10
                            </div>
                            <div className={`text-xs font-semibold ${
                              session.score >= 7 ? 'text-green-400' :
                              session.score >= 5 ? 'text-yellow-400' :
                              'text-orange-400'
                            }`}>
                              {session.score >= 7 ? 'Excellent' :
                               session.score >= 5 ? 'Good' : 'Need Improvement'}
                            </div>
                          </div>
                        )}
                        <FiCheckCircle className="text-green-500" size={20} />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-6">No completed sessions yet</p>
            )}
          </motion.div>

          {/* Insights Section */}
          <motion.div
            className="mb-8 glass rounded-lg p-6 border border-blue-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <FiAward className="text-yellow-500" size={20} />
              <h3 className="text-lg font-semibold text-white">Quick Insights</h3>
            </div>
            <ul className="space-y-2 text-gray-300 text-sm">
              {performanceData.avgScore >= 7 && (
                <li>✓ Great performance! Your average score is {performanceData.avgScore}/10. Keep it up!</li>
              )}
              {performanceData.avgScore >= 5 && performanceData.avgScore < 7 && (
                <li>✓ Good progress! Focus on the areas where you scored lower to improve further.</li>
              )}
              {performanceData.avgScore < 5 && performanceData.completedSessions > 0 && (
                <li>✓ Keep practicing! More attempts will help improve your scores.</li>
              )}
              {performanceData.completedSessions > 5 && (
                <li>✓ Consistency is key! You've completed {performanceData.completedSessions} sessions - great dedication!</li>
              )}
              {performanceData.bestScore - performanceData.worstScore >= 3 && (
                <li>✓ Notice your best score is {performanceData.bestScore - performanceData.worstScore} points higher than your worst. Review what worked in your best session.</li>
              )}
              {performanceData.scoreDistribution.find(s => s.range === '9-10')?.count > 0 && (
                <li>✓ You've achieved scores in the 9-10 range! You have the skills - stay confident.</li>
              )}
            </ul>
          </motion.div>

          {/* Close Button */}
          <motion.button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-semibold"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Close Analytics
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default PerformanceModal
