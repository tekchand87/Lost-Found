import AppError from "../utils/AppError.js";

const notFoundMiddleware = (req, res, next) => {
  next(
    new AppError(
      `Cannot find ${req.originalUrl} on this server.`,
      404
    )
  );
};

export default notFoundMiddleware;