
const jwt = require("jsonwebtoken");

// ============================================
// JWT AUTHENTICATION TOKEN GENERATOR
// ============================================

const generateToken = (id) => {
  try {
    // 1. Validate user ID
    if (!id) {
      throw new Error("User ID is required to generate token.");
    }

    const userId = id.toString().trim();

    if (!userId) {
      throw new Error("Invalid user ID.");
    }

    // 2. Validate JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || typeof jwtSecret !== "string") {
      throw new Error(
        "JWT_SECRET is missing from environment variables."
      );
    }

    // 3. Generate signed JWT
    const token = jwt.sign(
      {
        id: userId
      },
      jwtSecret,
      {
        expiresIn: "7d",
        algorithm: "HS256"
      }
    );

    // 4. Return token
    return token;

  } catch (error) {
    console.error("JWT Generation Error:", error.message);
    throw error;
  }
};

module.exports = generateToken;
