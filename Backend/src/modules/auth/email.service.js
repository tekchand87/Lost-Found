import nodemailer from "nodemailer";
import config from "../../config/config.js";

/**
 * Nodemailer Transport
 */
const transporter = nodemailer.createTransport({
  host: config.EMAIL_HOST,
  port: config.EMAIL_PORT,
  secure: config.EMAIL_SECURE,
  auth: {
    user: config.EMAIL_USER,
    pass: config.EMAIL_PASS,
  },
});

/**
 * Send Email
 */
const sendEmail = async ({ to, subject, html }) => {
  if (config.NODE_ENV === "test") {
    return {
      to,
      subject,
      html,
    };
  }

  await transporter.sendMail({
    from: `"FindIt AI" <${config.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

/**
 * Send Verification Email
 */
export const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${config.FRONTEND_URL}/verify-email/${token}`;

  const html = `
    <h2>Welcome to FindIt AI</h2>

    <p>Thank you for registering.</p>

    <p>Please click the button below to verify your email.</p>

    <a
      href="${verificationUrl}"
      style="
        display:inline-block;
        padding:12px 20px;
        background:#2563eb;
        color:white;
        text-decoration:none;
        border-radius:6px;
      "
    >
      Verify Email
    </a>

    <p>This link expires in 24 hours.</p>
  `;

  await sendEmail({
    to: email,
    subject: "Verify Your Email",
    html,
  });
};

/**
 * Send Password Reset Email
 */
export const sendResetPasswordEmail = async (email, token) => {
  const resetUrl = `${config.FRONTEND_URL}/reset-password/${token}`;

  const html = `
    <h2>Password Reset</h2>

    <p>You requested a password reset.</p>

    <a
      href="${resetUrl}"
      style="
        display:inline-block;
        padding:12px 20px;
        background:#dc2626;
        color:white;
        text-decoration:none;
        border-radius:6px;
      "
    >
      Reset Password
    </a>

    <p>This link expires in 30 minutes.</p>
  `;

  await sendEmail({
    to: email,
    subject: "Reset Your Password",
    html,
  });
};
