import crypto from "crypto";

import config from "../../config/config.js";

const isProduction = config.NODE_ENV === "production";
const refreshCookieMaxAge =
  config.JWT_REFRESH_COOKIE_DAYS * 24 * 60 * 60 * 1000;

export const accessCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
};

export const refreshCookieOptions = {
  ...accessCookieOptions,
  maxAge: refreshCookieMaxAge,
};

export const csrfCookieOptions = {
  httpOnly: false,
  sameSite: "lax",
  secure: isProduction,
  maxAge: refreshCookieMaxAge,
};

export const createCsrfToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const setAuthCookies = (res, tokens) => {
  res.cookie("accessToken", tokens.accessToken, accessCookieOptions);
  res.cookie("refreshToken", tokens.refreshToken, refreshCookieOptions);
};

export const setCsrfCookie = (res, csrfToken) => {
  res.cookie("csrfToken", csrfToken, csrfCookieOptions);
};

export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", accessCookieOptions);
  res.clearCookie("refreshToken", accessCookieOptions);
  res.clearCookie("csrfToken", csrfCookieOptions);
};
