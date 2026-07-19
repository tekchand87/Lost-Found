import dotenv from "dotenv";

// Initialize environment variables
dotenv.config();

// Define all mandatory keys required for production stability
const requiredEnvVars = [
  "PORT",
  "MONGO_URI",
  "EMAIL_USER",
  "EMAIL_PASS",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "JWT_REFRESH_SECRET",
  "JWT_REFRESH_EXPIRES_IN",
  "EMAIL_HOST",
  "EMAIL_PORT",
  "EMAIL_SECURE",
  "FRONTEND_URL"
];

// Dynamically validate each environment variable
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`[Configuration Error] Critical variable "${envVar}" is missing from your .env file.`);
  }
}

// Map validated variables to an immutable config layout
const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT, 10),
  MONGO_URI: process.env.MONGO_URI, // Fix: Explicitly added back to the export object
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,
  JWT_REFRESH_COOKIE_DAYS: Number(process.env.JWT_REFRESH_COOKIE_DAYS || 7),
  EMAIL_HOST: process.env.EMAIL_HOST,
  EMAIL_PORT: Number(process.env.EMAIL_PORT),
  EMAIL_SECURE: process.env.EMAIL_SECURE === "true",
  FRONTEND_URL: process.env.FRONTEND_URL,
};

export default config;
