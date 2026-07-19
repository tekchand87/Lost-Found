import * as authService from "./auth.service.js";
import {
  clearAuthCookies,
  createCsrfToken,
  setAuthCookies,
  setCsrfCookie,
} from "./auth.cookies.js";
import catchAsync from "../../utils/catchAsync.js";

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body);

  return res.status(201).json({
    success: true,
    message: "Registration successful. Please verify your email.",
    data: user,
  });
});

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  const csrfToken = createCsrfToken();

  setAuthCookies(res, result.tokens);
  setCsrfCookie(res, csrfToken);

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      csrfToken,
      user: result.user,
    },
  });
});

/**
 * @desc    Verify Email
 * @route   GET /api/v1/auth/verify-email/:token
 * @access  Public
 */
export const verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.params;
  const result = await authService.verifyEmail(token);
  const csrfToken = createCsrfToken();

  setAuthCookies(res, result.tokens);
  setCsrfCookie(res, csrfToken);

  return res.json({
    success: true,
    message: result.message,
    data: {
      csrfToken,
      user: result.user,
    },
  });
});

/**
 * @desc    Forgot Password
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * @desc    Reset Password
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = catchAsync(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const result = await authService.resetPassword(token, password);
  const csrfToken = createCsrfToken();

  setAuthCookies(res, result.tokens);
  setCsrfCookie(res, csrfToken);

  return res.status(200).json({
    success: true,
    message: result.message,
    data: {
      csrfToken,
      user: result.user,
    },
  });
});

export const getCsrfToken = catchAsync(async (req, res) => {
  const csrfToken = createCsrfToken();
  setCsrfCookie(res, csrfToken);

  return res.status(200).json({
    success: true,
    message: "CSRF token generated successfully.",
    data: {
      csrfToken,
    },
  });
});

export const refreshSession = catchAsync(async (req, res) => {
  const result = await authService.refreshSession(req.cookies?.refreshToken);
  const csrfToken = createCsrfToken();

  setAuthCookies(res, result.tokens);
  setCsrfCookie(res, csrfToken);

  return res.status(200).json({
    success: true,
    message: "Session refreshed successfully.",
    data: {
      csrfToken,
      user: result.user,
    },
  });
});


/**
 * @desc    Logout User
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
export const logout = catchAsync(async (req, res) => {
  await authService.logout(req.user, req.cookies?.refreshToken);
  clearAuthCookies(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});
