import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { verifyAccessToken } from "../modules/auth/token.service.js";

const authenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;
  const token = req.cookies?.accessToken || bearerToken;

  if (!token) {
    return next(new AppError("Authentication token is missing.", 401));
  }

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return next(new AppError("User not found.", 401));
  }

  if (!user.isVerified) {
    return next(new AppError("Please verify your email first.", 403));
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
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
