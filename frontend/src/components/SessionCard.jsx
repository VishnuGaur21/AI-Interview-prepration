import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FiPlay, FiCalendar, FiBriefcase } from 'react-icons/fi'
import moment from 'moment'

const SessionCard = ({ session }) => {
  // Add null checks
  if (!session) {
    return null;
  }

  return (
    <motion.div
      className="glass rounded-xl p-6 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 cursor-pointer group"
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold gradient-text mb-2">{session.role || 'Unknown Role'}</h3>
          <div className="flex items-center gap-4 text-sm text-gray-300">
            <div className="flex items-center gap-1">
              <FiBriefcase size={14} />
              <span>{session.experience || 'Not specified'}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiCalendar size={14} />
              <span>{session.createdAt ? moment(session.createdAt).format('MMM DD, YYYY') : 'No date'}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold gradient-text">
            {session.questions?.length || 0}
          </div>
          <div className="text-xs text-gray-400">Questions</div>
        </div>
      </div>

      {session.description && (
        <p className="text-sm text-gray-300 mb-4 line-clamp-2">{session.description}</p>
      )}

      {session.topicsToFocus && (
        <div className="mb-4">
          <div className="text-xs text-gray-400 mb-1">Focus Topics:</div>
          <div className="flex flex-wrap gap-1">
            {session.topicsToFocus.split(',').map((topic, index) => (
              <span
                key={index}
                className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full"
              >
                {topic.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

      <Link to={`/interviewprep/${session._id}`}>
        <motion.button
          className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-orange-500/25 transition-all"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <FiPlay size={16} />
          Start Interview
        </motion.button>
      </Link>
    </motion.div>
  )
}

export default SessionCard