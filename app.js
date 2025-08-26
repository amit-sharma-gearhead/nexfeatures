const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");
const AppError = require("./src/utils/appError");
const GlobalError = require("./src/utils/errorHandler");

const UserRoutes = require("./src/routes/user/userRoutes");

const app = express();

app.use(cors());

app.use(helmet());

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

app.use(compression());

app.use("/api/v1", UserRoutes);

app.all(/.*/, (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(GlobalError);


module.exports = app;