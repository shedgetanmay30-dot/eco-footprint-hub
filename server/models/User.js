
const mongoose = require("mongoose");

// ==========================================
// USER SCHEMA
// ==========================================

const userSchema = new mongoose.Schema(
  {
    // BASIC USER INFORMATION
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // EMAIL
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    // PASSWORD
    // Password is hashed in authController.js.
    // select:false hides password from normal queries.
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [
        8,
        "Password must contain at least 8 characters",
      ],
      select: false,
    },

    // USER ROLE
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
      index: true,
    },

    // ECO REWARD POINTS
    points: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ENVIRONMENTAL SCORE
    greenScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // ACTIVITY STATISTICS
    totalActivities: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalEmission: {
      type: Number,
      default: 0,
      min: 0,
    },

    // LAST ACTIVITY
    lastActivityAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

// Email unique index is created by unique: true above.
// Do not define another email index here.

// Leaderboard optimization
userSchema.index({
  points: -1,
  greenScore: -1,
});

// ==========================================
// PREVENT MODEL OVERWRITE ERROR
// ==========================================

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

module.exports = User;
