import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../../config/config.js";

/**
 * Generate Email Verification Token
 */
export const generateVerificationToken = () => {
  const token = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours

  return {
    token,
    hashedToken,
    expiresAt,
  };
};

/**
 * Generate Password Reset Token
 */
export const generateResetPasswordToken = () => {
  const token = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

  return {
    token,
    hashedToken,
    expiresAt,
  };
};

/**
 * Hash Incoming Token
 * Used while verifying email/reset password.
 */
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Generate JWT Access Token
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      registrationNumber: user.registrationNumber,
    },
    config.JWT_SECRET,
    {
      expiresIn: config.JWT_EXPIRES_IN,
    }
  );
};

export const generateRefreshToken = (user) => {
  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_REFRESH_SECRET,
    {
      expiresIn: config.JWT_REFRESH_EXPIRES_IN,
    }
  );

  return {
    token,
    expiresAt: new Date(
      Date.now() + config.JWT_REFRESH_COOKIE_DAYS * 24 * 60 * 60 * 1000
    ),
  };
};

/**
 * Verify JWT
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.JWT_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.JWT_REFRESH_SECRET);
};
