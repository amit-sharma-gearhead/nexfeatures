const { verifyAccessToken } = require("../../utils/jwt");
const User = require("../../models/user");
const Session = require("../../models/session");



const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return res.status(401).json({ status: "fail", message: "Not authenticated" });
    }
    
    // 1) verify access token
    const decoded = verifyAccessToken(token);

    if (!decoded?.sid) {
      return res.status(401).json({ status: "fail", message: "Token missing session binding" });
    }

    // 2) ensure user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ status: "fail", message: "User no longer exists" });
    }

    // 3) ensure THIS session still exists and not revoked
    const session = await Session.findOne({ _id: decoded.sid, userId: user._id, revokedAt: null });
    if (!session) {
      return res.status(401).json({ status: "fail", message: "Session revoked or expired" });
    }

    req.user = user;
    req.session = session;
    next();
  } catch (err) {
    return res.status(401).json({ status: "fail", message: "Invalid or expired token" });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "fail",
        message: "You do not have permission to perform this action",
      });
    }
    next();
  };
};

module.exports = { 
  protect,
  restrictTo 
};
