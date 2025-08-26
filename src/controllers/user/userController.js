const User = require("../../models/user");
const catchAsync = require("../../utils/catchAsync");



exports.getUserProfile = catchAsync(async (req, res) => {

  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    return res.status(404).json({
      status: "fail",
      message: "User not found",
    });
  }

  res.status(200).json({
    status: "success",
    data: user,
  });
});