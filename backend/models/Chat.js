const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, required: true },
  senderType: { type: String, enum: ['student', 'authority'], required: true },
  senderName: { type: String, required: true },
  message: { type: String, required: false },
  file: {
    name: { type: String },
    type: { type: String },
    data: { type: String }, 
  },
  timestamp: { type: Date, default: Date.now }
}, { _id: true });

const ChatSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Authority', required: true },
  leaveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Leave' },
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'declined', 'closed'], 
    default: 'pending' 
  },
  requestedBy: { type: String, enum: ['student', 'authority'], required: true },
  messages: [MessageSchema]
}, { timestamps: true });

module.exports = mongoose.model("Chat", ChatSchema);

