import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { verifyAccessToken } from "../modules/Auth/token.service.js";

/**
 * ============================================================
 * Authenticate User Middleware
 * ------------------------------------------------------------
 * Responsibilities:
 * 1. Read JWT from Authorization header.
 * 2. Verify JWT.
 * 3. Find user in database.
 * 4. Ensure user still exists.
 * 5. Ensure email is verified.
 * 6. Attach user to req.user.
 * ============================================================
 */
const authenticate = async (req, res, next) => {
  try {
    // Authorization Header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next(
        new AppError(
          "Authorization header is missing.",
          401
        )
      );
    }

    // Must be Bearer Token
    if (!authHeader.startsWith("Bearer ")) {
      return next(
        new AppError(
          "Invalid authorization format.",
          401
        )
      );
    }

    // Extract Token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(
        new AppError(
          "Authentication token is missing.",
          401
        )
      );
    }

    // Verify JWT
    const decoded = verifyAccessToken(token);

    // Find User
    const user = await User.findById(decoded.id).select("-password");
    
    if (!user) {
      return next(
        new AppError(
          "User not found.",
          401
        )
      );
    }

    // Email Verification Check
    if (!user.isVerified) {
      return next(
        new AppError(
          "Please verify your email first.",
          403
        )
      );
    }

    // Attach User
    req.user = user;

    next();

  } catch (error) {

    // JWT Errors
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError(
          "Token has expired. Please login again.",
          401
        )
      );
    }

    if (error.name === "JsonWebTokenError") {
      return next(
        new AppError(
          "Invalid authentication token.",
          401
        )
      );
    }

    next(error);
  }
};

/**
 * ============================================================
 * Role Authorization Middleware
 * ============================================================
 */
export const authorize = (...roles) => {
  return (req, res, next) => {

    if (!req.user) {
      return next(
        new AppError(
          "Authentication required.",
          401
        )
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          "You are not authorized to access this resource.",
          403
        )
      );
    }

    next();
  };
};
export default authenticate;