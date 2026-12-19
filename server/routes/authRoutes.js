
const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Register a new user
router.post("/register", (req, res, next) => {
  registerUser(req, res, next);
});

// Login an existing user
router.post("/login", (req, res, next) => {
  loginUser(req, res, next);
});

// Handle unsupported authentication methods
router.all("/", (req, res) => {
  return res.status(405).json({
    success: false,
    message: "Method not allowed.",
  });
});

module.exports = router;
