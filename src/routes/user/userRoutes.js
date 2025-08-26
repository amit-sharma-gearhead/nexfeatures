const express = require("express");
const router = express.Router();

const authRouter = require("./authRouter");
const userRouter = require("./userRouter");


router.use(
    "/user",
    authRouter,
    userRouter
);


module.exports = router;
