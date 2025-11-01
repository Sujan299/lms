const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String,
  className: String,
  rollNumber: String,
  phone: String,
  email: String,
  password: String,
  profileImage: {
    url: String,
    publicId: String
  },
  otp: String,
  verified: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
