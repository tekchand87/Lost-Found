import AppError from "../utils/AppError.js";

export const validateBody = (schema) => {
  return async (req, res, next) => {
    try {
      await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      next();
    } catch (error) {
      const message =
        error?.issues?.map((issue) => issue.message).join(", ") ||
        "Validation failed.";

      next(new AppError(message, 400));
    }
  };
};
