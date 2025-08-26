const User = require("../../models/user");
const catchAsync = require("../../utils/catchAsync");
const bcrypt = require("bcrypt");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../../utils/jwt");
const Session = require("../../models/session");
const jwt = require("jsonwebtoken");


exports.userRegistration = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      status: "fail",
      message: "Email already exists!",
    });
  }

  const newUser = await User.create({ name, email, password });

  res.status(201).json({
    status: "success",
    data: newUser,
  });
});

exports.userlogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      status: "fail",
      message: "Please provide email and password!",
    });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({
      status: "fail",
      message: "Incorrect email or password",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      status: "fail",
      message: "Incorrect email or password",
    });
  }

  // create session (no token yet)
  const session = await Session.create({
    userId: user._id,
    device: req.headers["user-agent"],
    ip: req.ip,
  });

  // sign tokens bound to this session
  const accessToken = signAccessToken(user._id, session._id.toString());
  const refreshToken = signRefreshToken(user._id, session._id.toString());

  // persist refresh token on the session
  session.refreshToken = refreshToken;
  await session.save();

  res.status(200).json({
    status: "success",
    accessToken,
    refreshToken,
  });
});

exports.refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(403).json({ status: "fail", message: "Refresh token required" });
  }

  let decoded;
  try {
    decoded = await verifyRefreshToken(refreshToken);
  } catch (err) {
    return res.status(403).json({ status: "fail", message: "Invalid/expired refresh token" });
  }

  const session = await Session.findOne({
    _id: decoded.sid,
    userId: decoded.id,
    refreshToken,
    revokedAt: null,
  });

  if (!session) {
    return res.status(403).json({ status: "fail", message: "Session not found or revoked" });
  }

  const newAccessToken = signAccessToken(decoded.id, decoded.sid);

  return res.status(200).json({
    status: "success",
    accessToken: newAccessToken,
  });
});

exports.logout = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ status: "fail", message: "Refresh token required" });

  const session = await Session.findOneAndUpdate(
    { refreshToken, revokedAt: null },
    { $set: { revokedAt: new Date(), refreshToken: null } }
  );

  res.status(200).json({ status: "success", message: "Logged out" });
});

// logout all devices (requires protect)
exports.logoutAll = catchAsync(async (req, res) => {
  await Session.updateMany(
    { userId: req.user._id, revokedAt: null },
    { $set: { revokedAt: new Date(), refreshToken: null } }
  );
  res.status(200).json({ status: "success", message: "Logged out from all devices" });
});

