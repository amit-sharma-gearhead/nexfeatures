const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../../middlewares/user/authMiddleware");
const userController = require("../../controllers/user/userController")


router.get(
    "/profile",
    protect,
    restrictTo("USER"),
    userController.getUserProfile
);

module.exports = router;