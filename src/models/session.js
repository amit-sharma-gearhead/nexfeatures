const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  refreshToken: { type: String, default: null },
  device: { type: String, default: "Unknown" },
  ip: { type: String, default: null },
  revokedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now, expires: "30d" },
});

module.exports = mongoose.model("Session", sessionSchema);
