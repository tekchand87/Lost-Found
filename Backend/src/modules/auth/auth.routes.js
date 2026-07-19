import express from "express";

import {
  forgotPassword,
  getCsrfToken,
  login,
  logout,
  refreshSession,
  register,
  resetPassword,
  verifyEmail,
} from "./auth.controllers.js";
import authSchemas from "./auth.validator.js";
import authenticate from "../../middleware/auth.middleware.js";
import requireCsrf from "../../middleware/csrf.middleware.js";
import { validateBody } from "../../middleware/validate.middleware.js";

import {
  authRateLimiter,
  passwordRecoveryRateLimiter,
} from "../../middleware/rateLimiter.middleware.js";

const router = express.Router();

router.post(
  "/register",
  authRateLimiter,
  validateBody(authSchemas.register),
  register
);

router.post(
  "/login",
  authRateLimiter,
  validateBody(authSchemas.login),
  login
);

router.get(
  "/verify-email/:token",
  verifyEmail
);

router.get("/csrf-token", getCsrfToken);

router.post(
  "/forgot-password",
  passwordRecoveryRateLimiter,
  validateBody(authSchemas.forgotPassword),
  forgotPassword
);

router.post(
  "/reset-password/:token",
  passwordRecoveryRateLimiter,
  validateBody(authSchemas.resetPassword),
  resetPassword
);

router.post("/refresh-token", requireCsrf, refreshSession);

router.post(
  "/logout",
  requireCsrf,
  authenticate,
  logout
);

export default router;
