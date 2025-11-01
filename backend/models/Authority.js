const mongoose = require("mongoose");

const AuthoritySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["Class Teacher", "Principal", "Department Head", "Warden"], required: true },
  isBlocked: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Authority", AuthoritySchema);