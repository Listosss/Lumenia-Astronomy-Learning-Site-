require("dotenv").config();

const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const contentRoutes = require("./routes/contentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const progressRoutes = require("./routes/progressRoutes");
const achievementRoutes = require("./routes/achievementRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "lumenia-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api", contentRoutes);
app.use("/api", progressRoutes);
app.use("/api", achievementRoutes);
app.use("/api", adminRoutes);

app.listen(PORT, () => {
  // Keep output compact for dev terminal readability.
  console.log(`Lumenia backend is running on port ${PORT}`);
});
