
require("dotenv").config();

// Fix MongoDB Atlas DNS resolution in Node.js
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    const {
      MONGO_URI,
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PASSWORD
    } = process.env;

    // Check environment variables
    if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Missing required environment variables in server/.env");
    }

    // Connect to MongoDB Atlas
    await mongoose.connect(MONGO_URI);

    console.log("MongoDB Connected Successfully");

    const email = ADMIN_EMAIL.trim().toLowerCase();

    // Check whether admin account already exists
    let admin = await User.findOne({ email }).select("+password");

    if (admin) {
      // Promote existing account to admin
      admin.role = "admin";
      await admin.save();

      console.log("Existing account promoted to admin.");
    } else {
      // Hash password before saving
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

      // Create new admin account
      admin = await User.create({
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully.");
    }

    console.log("--------------------------------");
    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin();
