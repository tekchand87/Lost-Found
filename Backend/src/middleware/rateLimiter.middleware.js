 import rateLimit from "express-rate-limit";

/**
 * General API Rate Limiter
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 Minutes
  max: 100,
  message: {
    status: "fail",
    message: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Authentication Rate Limiter
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 Minutes
  max: 20,
  message: {
    status: "fail",
    message: "Too many authentication requests. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Forgot Password Rate Limiter
 */
export const passwordRecoveryRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 Hour
  max: 5,
  message: {
    status: "fail",
    message: "Too many password recovery requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});