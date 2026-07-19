import User from "../../models/user.model.js";
import AppError from "../../utils/AppError.js";
import {
  sendResetPasswordEmail,
  sendVerificationEmail,
} from "./email.service.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateResetPasswordToken,
  generateVerificationToken,
  hashToken,
  verifyRefreshToken,
} from "./token.service.js";

const sanitizeUser = (user) => {
  const safeUser = user.toObject();

  delete safeUser.password;
  delete safeUser.verificationToken;
  delete safeUser.verificationTokenExpires;
  delete safeUser.resetPasswordToken;
  delete safeUser.resetPasswordExpires;
  delete safeUser.refreshToken;
  delete safeUser.refreshTokenExpires;

  return safeUser;
};

const buildAuthResponse = async (user) => {
  const accessToken = generateAccessToken(user);
  const refresh = generateRefreshToken(user);

  user.refreshToken = hashToken(refresh.token);
  user.refreshTokenExpires = refresh.expiresAt;
  await user.save();

  return {
    user: sanitizeUser(user),
    tokens: {
      accessToken,
      refreshToken: refresh.token,
    },
  };
};

export const register = async (userData) => {
  const {
    name,
    registrationNumber,
    email,
    password,
    phone,
    profileImage,
  } = userData;

  const existingRegistration = await User.findOne({
    registrationNumber,
  });

  if (existingRegistration) {
    throw new AppError("Registration number already exists.", 409);
  }

  const existingEmail = await User.findOne({ email });

  if (existingEmail) {
    throw new AppError("Email already exists.", 409);
  }

  const verification = generateVerificationToken();

  const user = new User({
    name,
    registrationNumber,
    email,
    password,
    phone,
    profileImage,
    isVerified: false,
    verificationToken: verification.hashedToken,
    verificationTokenExpires: verification.expiresAt,
  });

  await user.save();

  try {
    await sendVerificationEmail(user.email, verification.token);
  } catch (error) {
    console.error("Failed to send verification email:", error.message);
  }

  return sanitizeUser(user);
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select(
    "+password +verificationToken +verificationTokenExpires"
  );

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.isVerified) {
    throw new AppError("Please verify your email before logging in.", 403);
  }

  return buildAuthResponse(user);
};

export const verifyEmail = async (token) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: {
      $gt: new Date(),
    },
  }).select("+verificationToken +verificationTokenExpires");

  if (!user) {
    throw new AppError("Verification link is invalid or has expired.", 400);
  }

  user.isVerified = true;
  user.verificationToken = null;
  user.verificationTokenExpires = null;
  await user.save();

  return {
    message: "Email verified successfully.",
    ...(await buildAuthResponse(user)),
  };
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    return {
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };
  }

  const reset = generateResetPasswordToken();

  user.resetPasswordToken = reset.hashedToken;
  user.resetPasswordExpires = reset.expiresAt;
  await user.save();

  try {
    await sendResetPasswordEmail(user.email, reset.token);
  } catch (error) {
    console.error("Failed to send password reset email:", error.message);
  }

  return {
    message:
      "If an account with that email exists, a password reset link has been sent.",
  };
};

export const resetPassword = async (token, newPassword) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: {
      $gt: new Date(),
    },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    throw new AppError(
      "Password reset token is invalid or has expired.",
      400
    );
  }

  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  return {
    message: "Password has been reset successfully.",
    ...(await buildAuthResponse(user)),
  };
};

export const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError("Refresh token is missing.", 401);
  }

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.id).select(
    "+refreshToken +refreshTokenExpires"
  );

  if (!user) {
    throw new AppError("User not found.", 401);
  }

  const hashedRefreshToken = hashToken(refreshToken);
  const isStoredTokenValid =
    user.refreshToken === hashedRefreshToken &&
    user.refreshTokenExpires &&
    user.refreshTokenExpires > new Date();

  if (!isStoredTokenValid) {
    throw new AppError("Refresh token is invalid or has expired.", 401);
  }

  return buildAuthResponse(user);
};

export const logout = async (user, refreshToken) => {
  const userId = user?._id;
  const hashedRefreshToken = refreshToken ? hashToken(refreshToken) : null;

  const dbUser = userId
    ? await User.findById(userId).select("+refreshToken +refreshTokenExpires")
    : hashedRefreshToken
      ? await User.findOne({
          refreshToken: hashedRefreshToken,
        }).select("+refreshToken +refreshTokenExpires")
      : null;

  if (dbUser) {
    dbUser.refreshToken = null;
    dbUser.refreshTokenExpires = null;
    await dbUser.save();
  }

  return {
    message: "Logged out successfully.",
  };
};
