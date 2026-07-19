import AppError from "../utils/AppError.js";

const requireCsrf = (req, res, next) => {
  const csrfCookie = req.cookies?.csrfToken;
  const csrfHeader = req.headers["x-csrf-token"];

  if (!csrfCookie || !csrfHeader) {
    return next(new AppError("CSRF token is missing.", 403));
  }

  if (csrfCookie !== csrfHeader) {
    return next(new AppError("CSRF token is invalid.", 403));
  }

  next();
};

export default requireCsrf;
