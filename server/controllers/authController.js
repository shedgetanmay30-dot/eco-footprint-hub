
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// ==========================================
// HELPER: FORMAT USER RESPONSE
// ==========================================

const formatUserResponse = (user) => ({
  _id: user._id.toString(),
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role || "user",
  points: user.points || 0,
  greenScore: user.greenScore || 0,
  totalActivities: user.totalActivities || 0,
  totalEmission: user.totalEmission || 0,
});

// ==========================================
// HELPER: NORMALIZE EMAIL
// ==========================================

const normalizeEmail = (email) =>
  email.trim().toLowerCase();

// ==========================================
// HELPER: CHECK JWT CONFIGURATION
// ==========================================

const checkJWTConfiguration = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environment variables.");
  }
};

// ==========================================
// USER REGISTRATION
// ==========================================

exports.registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter all required fields.",
      });
    }

    // Validate data types
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details.",
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = normalizeEmail(email);

    // Validate name
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 50 characters.",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    checkJWTConfiguration();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    // Hash password exactly once
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    console.log("Registration successful. User ID:", user._id.toString());

    // Generate token
    const token = generateToken(user._id.toString());

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: formatUserResponse(user),
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  }
};

// ==========================================
// USER LOGIN
// ==========================================

exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Validate data types
    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details.",
      });
    }

    const normalizedEmail = normalizeEmail(email);

    // Retrieve user and password hash
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    // Diagnostic log: never log passwords or password hashes
    console.log(
      "Login user lookup:",
      user ? "USER FOUND" : "USER NOT FOUND"
    );

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    console.log(
      "Login password comparison:",
      isPasswordCorrect ? "MATCH" : "NO MATCH"
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Verify JWT configuration
    checkJWTConfiguration();

    // Generate token
    const token = generateToken(user._id.toString());

    console.log("Login successful. User ID:", user._id.toString());

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: formatUserResponse(user),
    });

  } catch (error) {
    console.error("Login error:", error.message);
    return next(error);
  }
};
