const jwt = require("jsonwebtoken");

const signAccessToken = (userId, sessionId) =>
  jwt.sign(
    { id: userId, sid: sessionId },
    process.env.JWT_SECRET,
    { expiresIn: "1d", jwtid: String(sessionId) }
  );

const signRefreshToken = (userId, sessionId) =>
  jwt.sign(
    { id: userId, sid: sessionId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken };
