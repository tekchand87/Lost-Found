import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.PORT = "3001";
process.env.EMAIL_USER = "test@example.com";
process.env.EMAIL_PASS = "password";
process.env.EMAIL_HOST = "smtp.example.com";
process.env.EMAIL_PORT = "587";
process.env.EMAIL_SECURE = "false";
process.env.JWT_SECRET = "access-secret-for-tests";
process.env.JWT_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_SECRET = "refresh-secret-for-tests";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";
process.env.JWT_REFRESH_COOKIE_DAYS = "7";
process.env.FRONTEND_URL = "http://localhost:5173";

let mongoServer;
let app;
let connectDB;
let User;
let generateVerificationToken;
let generateResetPasswordToken;

const extractCookieValue = (cookies, cookieName) => {
  const targetCookie = cookies.find((cookie) =>
    cookie.startsWith(`${cookieName}=`)
  );

  return targetCookie?.split(";")[0].split("=")[1];
};

before(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      ip: "127.0.0.1",
    },
  });
  process.env.MONGO_URI = mongoServer.getUri();

  const [
    { default: appModule },
    { default: connectDBModule },
    { default: userModel },
    tokenService,
  ] = await Promise.all([
    import("../src/app.js"),
    import("../src/config/database.js"),
    import("../src/models/user.model.js"),
    import("../src/modules/auth/token.service.js"),
  ]);

  app = appModule;
  connectDB = connectDBModule;
  User = userModel;
  generateVerificationToken = tokenService.generateVerificationToken;
  generateResetPasswordToken = tokenService.generateResetPasswordToken;

  await connectDB();
});

beforeEach(async () => {
  await User.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("Auth module", () => {
  test("registers a user without issuing auth cookies", async () => {
    const response = await request(app).post("/api/v1/auth/register").send({
      name: "Test User",
      registrationNumber: "REG1001",
      email: "register@example.com",
      password: "Password@123",
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.headers["set-cookie"], undefined);

    const createdUser = await User.findOne({ email: "register@example.com" });
    assert.ok(createdUser);
    assert.equal(createdUser.isVerified, false);
  });

  test("verifies email and sets access, refresh, and csrf cookies", async () => {
    const verification = generateVerificationToken();

    await User.create({
      name: "Verify User",
      registrationNumber: "REG1002",
      email: "verify@example.com",
      password: "Password@123",
      verificationToken: verification.hashedToken,
      verificationTokenExpires: verification.expiresAt,
    });

    const response = await request(app).get(
      `/api/v1/auth/verify-email/${verification.token}`
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.user.email, "verify@example.com");
    assert.ok(response.body.data.csrfToken);
    assert.ok(extractCookieValue(response.headers["set-cookie"], "accessToken"));
    assert.ok(extractCookieValue(response.headers["set-cookie"], "refreshToken"));
    assert.ok(extractCookieValue(response.headers["set-cookie"], "csrfToken"));
  });

  test("logs in a verified user and refresh requires csrf protection", async () => {
    await User.create({
      name: "Login User",
      registrationNumber: "REG1003",
      email: "login@example.com",
      password: "Password@123",
      isVerified: true,
    });

    const agent = request.agent(app);

    const loginResponse = await agent.post("/api/v1/auth/login").send({
      email: "login@example.com",
      password: "Password@123",
    });

    assert.equal(loginResponse.status, 200);
    assert.ok(loginResponse.body.data.csrfToken);

    const missingCsrfResponse = await agent
      .post("/api/v1/auth/refresh-token")
      .send({});

    assert.equal(missingCsrfResponse.status, 403);
    assert.equal(missingCsrfResponse.body.message, "CSRF token is missing.");

    const refreshResponse = await agent
      .post("/api/v1/auth/refresh-token")
      .set("x-csrf-token", loginResponse.body.data.csrfToken)
      .send({});

    assert.equal(refreshResponse.status, 200);
    assert.equal(refreshResponse.body.success, true);
    assert.ok(refreshResponse.body.data.csrfToken);
  });

  test("resets password and issues a fresh authenticated session", async () => {
    const reset = generateResetPasswordToken();

    await User.create({
      name: "Reset User",
      registrationNumber: "REG1004",
      email: "reset@example.com",
      password: "Password@123",
      isVerified: true,
      resetPasswordToken: reset.hashedToken,
      resetPasswordExpires: reset.expiresAt,
    });

    const response = await request(app)
      .post(`/api/v1/auth/reset-password/${reset.token}`)
      .send({
        password: "NewPassword@123",
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.ok(response.body.data.csrfToken);
    assert.ok(extractCookieValue(response.headers["set-cookie"], "accessToken"));
    assert.ok(extractCookieValue(response.headers["set-cookie"], "refreshToken"));

    const updatedUser = await User.findOne({ email: "reset@example.com" }).select(
      "+password"
    );
    const passwordMatches = await updatedUser.comparePassword("NewPassword@123");
    assert.equal(passwordMatches, true);
  });

  test("logs out only when a valid csrf token is supplied", async () => {
    await User.create({
      name: "Logout User",
      registrationNumber: "REG1005",
      email: "logout@example.com",
      password: "Password@123",
      isVerified: true,
    });

    const agent = request.agent(app);

    const loginResponse = await agent.post("/api/v1/auth/login").send({
      email: "logout@example.com",
      password: "Password@123",
    });

    const failedLogoutResponse = await agent.post("/api/v1/auth/logout").send({});
    assert.equal(failedLogoutResponse.status, 403);

    const logoutResponse = await agent
      .post("/api/v1/auth/logout")
      .set("x-csrf-token", loginResponse.body.data.csrfToken)
      .send({});

    assert.equal(logoutResponse.status, 200);
    assert.equal(logoutResponse.body.success, true);

    const clearedCookies = logoutResponse.headers["set-cookie"];
    assert.ok(
      clearedCookies.some((cookie) => cookie.startsWith("accessToken=;"))
    );
    assert.ok(
      clearedCookies.some((cookie) => cookie.startsWith("refreshToken=;"))
    );
    assert.ok(clearedCookies.some((cookie) => cookie.startsWith("csrfToken=;")));
  });
});
