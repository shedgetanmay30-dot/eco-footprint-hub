
const mongoose = require("mongoose");

// ============================================
// MONGODB DATABASE CONNECTION
// ============================================

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    // Check MongoDB URI
    if (!mongoURI) {
      throw new Error(
        "MONGO_URI is missing. Please configure it in the environment variables."
      );
    }

    // Mongoose configuration
    mongoose.set("strictQuery", true);

    // Connect to MongoDB
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 0,
      autoIndex: true
    });

    const connection = mongoose.connection;

    console.log("\n====================================");
    console.log("   MONGODB CONNECTED SUCCESSFULLY");
    console.log("====================================");
    console.log("Database:", connection.name);
    console.log("Host:", connection.host);
    console.log("Port:", connection.port);
    console.log("Connection State:", connection.readyState === 1 ? "Connected" : "Disconnected");
    console.log("====================================\n");

    return connection;

  } catch (error) {
    console.error("\n====================================");
    console.error("   MONGODB CONNECTION FAILED");
    console.error("====================================");
    console.error("Error:", error.message);
    console.error("====================================\n");

    throw error;
  }
};

// ============================================
// DATABASE CONNECTION EVENT LISTENERS
// ============================================

mongoose.connection.on("connected", () => {
  console.log("MongoDB connection established.");
});

mongoose.connection.on("disconnected", () => {
  console.error("MongoDB connection lost.");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB connection restored.");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

// ============================================
// EXPORT DATABASE CONNECTION
// ============================================

module.exports = connectDB;
