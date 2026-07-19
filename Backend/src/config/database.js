import mongoose from "mongoose";
import config from "./config.js";

// Keep track of the connection state
let isConnected = false;

const connectDB = async () => {
  // Prevent redundant connection attempts
  if (isConnected) {
    console.log("=> Using existing MongoDB connection");
    return;
  }

  // Set Mongoose configuration options
  mongoose.set("strictQuery", true);

  // Configuration options for stability and scaling
  const options = {
    autoIndex: config.NODE_ENV === "development", // Disable in production for performance
    maxPoolSize: 10,                              // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000,               // End attempt after 5 seconds
    socketTimeoutMS: 45000,                       // Close inactive sockets after 45 seconds
  };

  try {
    const db = await mongoose.connect(config.MONGO_URI, options);
    isConnected = db.connections[0].readyState === 1;
    console.log(`[Database] MongoDB connected successfully to: ${db.connection.host}`);
  } catch (error) {
    console.error("[Database Error] Critical failure during connection: ", error);
    
    // In production, crash gracefully so the orchestrator (PM2/Docker) can restart the container
    if (config.NODE_ENV === "production") {
      process.exit(1);
    }
  }
};

// Handle unexpected connection interruptions post-boot
mongoose.connection.on("disconnected", () => {
  console.warn("[Database Warning] MongoDB connection lost. Attempting reconnect...");
  isConnected = false;
});

mongoose.connection.on("error", (err) => {
  console.error(`[Database Error] Runtime issue: ${err}`);
});

// Gracefully close connections when the application shuts down
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("[Database] Connection closed via app termination");
  process.exit(0);
});

export default connectDB;
