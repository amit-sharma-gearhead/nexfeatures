const express = require("express");
const router = express.Router();
const { protect } = require("../../middlewares/user/authMiddleware");
const authController = require("../../controllers/user/authController");



router.post(
    "/register",
    authController.userRegistration
);

router.post(
    "/login",
    authController.userlogin
);

router.post(
    "/refresh-token",
    authController.refreshToken
);

router.post("/logout", protect, authController.logout);

router.post("/logout-all", protect, authController.logoutAll);

module.exports = router;
