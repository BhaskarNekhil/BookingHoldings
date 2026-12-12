const express = require("express");
const path = require("node:path");
const pool = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const locationRoutes = require("./routes/location.routes");
const tripRoutes = require("./routes/trip.routes");
const groupRoutes = require("./routes/group.routes");
const matchRoutes = require("./routes/match.routes");
const hotelRoutes = require("./routes/hotel.routes");
const requestRoutes = require("./routes/request.routes");
const profileRoutes = require("./routes/profile.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const requestLogger = require("./middleware/request-logger.middleware");
const errorHandler = require("./middleware/error.middleware");

const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, "../../frontend/dist")));
app.use(express.static(path.join(__dirname, "../../frontend/public")));
app.use("/src", express.static(path.join(__dirname, "../../frontend/src")));

app.get("/api/interests", async (req, res, next) => {
  try {
    res.json((await pool.query("SELECT * FROM interests ORDER BY category, label")).rows);
  } catch (error) {
    next(error);
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", hotelRoutes);

app.use(errorHandler);

module.exports = app;
