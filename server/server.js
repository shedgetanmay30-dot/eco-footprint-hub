
const dns = require("node:dns");

// ============================================
// DNS CONFIGURATION FOR MONGODB ATLAS
// ============================================

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// ============================================
// LOAD ENVIRONMENT VARIABLES FIRST
// ============================================

const dotenv = require("dotenv");
dotenv.config();

// ============================================
// IMPORT PACKAGES
// ============================================

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

// ============================================
// EXPRESS APP
// ============================================

const app = express();

// ============================================
// CORS CONFIGURATION
// ============================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://eco-footprint-hub.vercel.app"
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("Blocked by CORS:", origin);

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));

// ============================================
// BODY PARSING MIDDLEWARE
// ============================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "10mb"
}));

// ============================================
// IMPORT ROUTES
// ============================================

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const footprintRoutes = require("./routes/footprintRoutes");
const activityRoutes = require("./routes/activityRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const tipRoutes = require("./routes/tipRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const adminRoutes = require("./routes/adminRoutes");

// IMPORTANT: Verify the actual filename and capitalization.
const badgeRoutes = require("./routes/badgeroutes");

// ============================================
// ROOT ROUTE
// ============================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Eco Footprint Hub API"
  });
});

// ============================================
// API HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Eco Footprint Hub API is running"
      : "API is running but database is disconnected",
    database: databaseConnected ? "Connected" : "Disconnected",
    timestamp: new Date().toISOString()
  });
});

// ============================================
// API ROUTES
// ============================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/footprint", footprintRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/tips", tipRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/badges", badgeRoutes);

// ============================================
// ERROR HANDLING
// ============================================

const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

app.use(notFound);
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("==================================");
    console.log("STARTING ECO FOOTPRINT HUB");
    console.log("==================================");

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables.");
    }

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from environment variables.");
    }

    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("MongoDB connected successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log("----------------------------------");
      console.log("ECO FOOTPRINT HUB SERVER");
      console.log("----------------------------------");
      console.log(`Server running on port ${PORT}`);
      console.log("Frontend: https://eco-footprint-hub.vercel.app");
      console.log("Local frontend: http://localhost:5173");
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log("----------------------------------");
    });

  } catch (error) {
    console.error("----------------------------------");
    console.error("FAILED TO START SERVER");
    console.error("----------------------------------");
    console.error(error.message);

    process.exit(1);
  }
};

startServer();
