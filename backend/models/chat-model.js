import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: {
    tokens: { type: Number, default: 0 },
    model: { type: String, default: "gpt-3.5-turbo" }
  }
});

const ChatHistorySchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    sessionId: { type: String, required: true, unique: true },
    title: { type: String, default: "New Chat" },
    messages: [ChatMessageSchema],
    context: {
      topic: { type: String, default: "general" },
      interviewType: { type: String, default: "" },
      difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "intermediate" }
    },
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    lastMessageAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Index for faster queries
ChatHistorySchema.index({ userId: 1, createdAt: -1 });

const ChatHistory = mongoose.model("ChatHistory", ChatHistorySchema);
export default ChatHistory;
