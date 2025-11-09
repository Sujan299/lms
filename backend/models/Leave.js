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
  otherAuthority: { type: String }, 
  otherLeaveType: { type: String },
  document: {
    name: { type: String },
    type: { type: String },
    data: { type: String },
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  priority: { type: Number, default: 5 },
  remarks: { type: String },
  reviewedAt: { type: Date },
  reviewedBy: { type: String }, 
}, { timestamps: true });

module.exports = mongoose.model("Leave", LeaveSchema);