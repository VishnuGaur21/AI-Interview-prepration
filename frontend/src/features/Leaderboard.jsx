import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiTrendingUp, FiFilter, FiChevronDown } from "react-icons/fi";
import axios from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import toast from "react-hot-toast";

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [filter, setFilter] = useState("global"); // global, weekly, monthly, trending
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchLeaderboard();
  }, [filter, page]);

  const fetchLeaderboard = async () => {
    console.log(`📊 Fetching ${filter} leaderboard...`);
    setLoading(true);

    try {
      let url = API_PATHS.LEADERBOARD.GET_GLOBAL;
      
      if (filter === "weekly") {
        url = API_PATHS.LEADERBOARD.GET_WEEKLY;
      } else if (filter === "monthly") {
        url = API_PATHS.LEADERBOARD.GET_MONTHLY;
      } else if (filter === "trending") {
        url = API_PATHS.LEADERBOARD.GET_TRENDING;
      }

      const response = await axios.get(url, {
        params: { page, limit: 50 }
      });

      if (response.data.success) {
        console.log("✅ Leaderboard fetched");
        setLeaderboard(response.data.data);
      }
    } catch (error) {
      console.error("❌ Leaderboard fetch error:", error);
      toast.error("Failed to fetch leaderboard");
    } finally {
      setLoading(false);
    }
  };

  const getTierColor = (tier) => {
    switch (tier) {
      case "diamond":
        return "from-blue-500 to-cyan-500";
      case "platinum":
        return "from-gray-300 to-blue-300";
      case "gold":
        return "from-yellow-400 to-yellow-600";
      case "silver":
        return "from-gray-400 to-gray-600";
      case "bronze":
        return "from-orange-600 to-orange-800";
      default:
        return "from-gray-500 to-gray-700";
    }
  };

  const getTierEmoji = (tier) => {
    const emojis = {
      diamond: "💎",
      platinum: "🥗",
      gold: "🥇",
      silver: "🥈",
      bronze: "🥉"
    };
    return emojis[tier] || "🏅";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <motion.div
        className="max-w-6xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-300">Compete with fellow interview seekers worldwide</p>
        </div>

        {/* Filters */}
        <motion.div
          className="flex justify-center gap-4 mb-8 flex-wrap"
          whileHover={{ scale: 1.02 }}
        >
          {["global", "weekly", "monthly", "trending"].map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
              className={`px-6 py-2 rounded-full font-semibold transition-all capitalize ${
                filter === f
                  ? "bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg shadow-orange-500/50"
                  : "bg-white/10 border border-white/20 text-white hover:bg-white/20"
              }`}
            >
              {f === "weekly" && "📅"} {f === "monthly" && "📊"} {f === "trending" && "🔥"}
              {f}
            </button>
          ))}
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-400 mt-4">Loading leaderboard...</p>
          </div>
        )}

        {/* Leaderboard Table */}
        {!loading && leaderboard.length > 0 && (
          <motion.div
            className="glass rounded-2xl overflow-hidden border border-white/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Desktop View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border-b border-white/20">
                    <th className="px-6 py-4 text-left text-white font-semibold">Rank</th>
                    <th className="px-6 py-4 text-left text-white font-semibold">User</th>
                    <th className="px-6 py-4 text-left text-white font-semibold">Tier</th>
                    <th className="px-6 py-4 text-right text-white font-semibold">Score</th>
                    <th className="px-6 py-4 text-right text-white font-semibold">Problems</th>
                    <th className="px-6 py-4 text-right text-white font-semibold">Interviews</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((user, idx) => (
                    <motion.tr
                      key={idx}
                      className="border-b border-white/10 hover:bg-white/5 transition-colors"
                      whileHover={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-bold text-lg">
                            {idx === 0 && "🥇"}
                            {idx === 1 && "🥈"}
                            {idx === 2 && "🥉"}
                            {idx >= 3 && (idx + 1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{user.userName}</p>
                          <p className="text-gray-400 text-sm">{user.userEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-white font-semibold text-sm bg-gradient-to-r ${getTierColor(
                            user.tier
                          )}`}
                        >
                          {getTierEmoji(user.tier)} {user.tier.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-white font-bold">{user.overallScore}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-orange-400">{user.codingStats?.problemsSolved || 0}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-purple-400">{user.interviewStats?.interviewsCompleted || 0}</p>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden space-y-4 p-4">
              {leaderboard.map((user, idx) => (
                <motion.div
                  key={idx}
                  className="bg-white/5 border border-white/10 rounded-lg p-4"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {idx === 0 && "🥇"}
                        {idx === 1 && "🥈"}
                        {idx === 2 && "🥉"}
                        {idx >= 3 && (
                          <span className="text-white font-bold text-xl">#{idx + 1}</span>
                        )}
                      </span>
                      <div>
                        <p className="text-white font-bold">{user.userName}</p>
                        <p className="text-gray-400 text-sm">{user.userEmail}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold px-2 py-1 rounded-full bg-gradient-to-r ${getTierColor(user.tier)} text-white`}>
                      {getTierEmoji(user.tier)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 text-center text-sm">
                    <div>
                      <p className="text-gray-400">Score</p>
                      <p className="text-white font-bold">{user.overallScore}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Problems</p>
                      <p className="text-orange-400 font-bold">{user.codingStats?.problemsSolved || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Interviews</p>
                      <p className="text-purple-400 font-bold">{user.interviewStats?.interviewsCompleted || 0}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && leaderboard.length === 0 && (
          <motion.div
            className="glass rounded-2xl p-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-gray-400">No users found for this filter</p>
          </motion.div>
        )}

        {/* Pagination */}
        {!loading && leaderboard.length > 0 && (
          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-white font-semibold">Page {page}</span>
            <button
              onClick={() => setPage(page + 1)}
              className="px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Leaderboard;
