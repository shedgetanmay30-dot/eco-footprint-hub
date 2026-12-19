
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

const protect = async (req, res, next) => {
  try {
    // 1. Check Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login."
      });
    }

    // 2. Extract token
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing."
      });
    }

    // 3. Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      console.error("JWT_SECRET is missing from environment variables.");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error."
      });
    }

    // 4. Verify JWT
    let decoded;

    try {
      decoded = jwt.verify(token, jwtSecret, {
        algorithms: ["HS256"]
      });
    } catch (jwtError) {
      console.error("JWT verification failed:", jwtError.name);

      if (jwtError.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Your session has expired. Please login again."
        });
      }

      return res.status(401).json({
        success: false,
        message: "Invalid authentication token. Please login again."
      });
    }

    // 5. Extract user ID from token
    const userId = decoded.id || decoded._id || decoded.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload. Please login again."
      });
    }

    // 6. Find user in database
    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please login again."
      });
    }

    // 7. Attach authenticated user
    req.user = user;

    // 8. Continue to requested route
    return next();

  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication server error."
    });
  }
};

module.exports = protect;
