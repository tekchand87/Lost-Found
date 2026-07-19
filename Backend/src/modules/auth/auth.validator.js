import { z } from "zod";

/**
 * Register Validation
 */
const register = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(100, "Name cannot exceed 100 characters"),

    registrationNumber: z
      .string()
      .trim()
      .min(5, "Registration number is required")
      .max(30, "Registration number is too long"),

    email: z
      .string()
      .trim()
      .email("Invalid email address"),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain one uppercase letter")
      .regex(/[a-z]/, "Password must contain one lowercase letter")
      .regex(/[0-9]/, "Password must contain one number")
      .regex(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Password must contain one special character"
      ),
  }),
});

/**
 * Login Validation
 */
const login = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Invalid email address"),

    password: z
      .string()
      .min(1, "Password is required"),
  }),
});

/**
 * Forgot Password Validation
 */
const forgotPassword = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Invalid email address"),
  }),
});

/**
 * Reset Password Validation
 */
const resetPassword = z.object({
  body: z.object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain one uppercase letter")
      .regex(/[a-z]/, "Password must contain one lowercase letter")
      .regex(/[0-9]/, "Password must contain one number")
      .regex(
        /[!@#$%^&*(),.?":{}|<>]/,
        "Password must contain one special character"
      ),
  }),
});

const authSchemas = {
  register,
  login,
  forgotPassword,
  resetPassword,
};

export default authSchemas;