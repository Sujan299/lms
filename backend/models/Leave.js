const mongoose = require("mongoose");

const LeaveSchema = new mongoose.Schema({
  name: { type: String, required: true },
  className: { type: String, required: true },
  rollNumber: { type: String, required: true },
  leaveType: { type: String, required: true },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  reason: { type: String, required: true },
  toWhom: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  appliedAt: { type: Date, default: Date.now },
  confirmationCode: { type: String, required: true },
  otherAuthority: { type: String }, // For custom authority names
  otherLeaveType: { type: String }, // For custom leave types
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  priority: { type: Number, default: 5 }, // 1 = highest, 5 = lowest
  remarks: { type: String },
  reviewedAt: { type: Date },
  reviewedBy: { type: String }, // Authority name who reviewed
}, { timestamps: true });

module.exports = mongoose.model("Leave", LeaveSchema);