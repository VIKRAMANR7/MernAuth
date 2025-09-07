import bcrypt from "bcryptjs";
import crypto from "crypto";
import sanitize from "mongo-sanitize";
import { generateCSRFToken } from "../configs/csrfMiddleware.js";
import {
  generateAccessToken,
  generateToken,
  revokeRefreshToken,
  verifyRefreshToken,
} from "../configs/generateToken.js";
import {
  getAccountLockoutHtml,
  getEmailChangeNotificationHtml,
  getEmailChangeVerificationHtml,
  getLoginNotificationHtml,
  getOtpHtml,
  getPasswordResetHtml,
  getPasswordResetSuccessHtml,
  getVerifyEmailHtml,
} from "../configs/html.js";
import sendEmail from "../configs/sendEmail.js";
import {
  emailSchema,
  forgotPasswordSchema,
  loginSchema,
  otpSchema,
  passwordSchema,
  registerSchema,
} from "../configs/zod.js";
import TryCatch from "../middleware/TryCatch.js";
import LoginHistory from "../models/LoginHistory.js";
import User from "../models/User.js";
import { redisClient } from "../server.js";
import { getDeviceInfo } from "../utils/deviceInfo.js";
import { trackLoginAttempt } from "../utils/loginHistory.js";
import { checkPasswordBreach } from "../utils/passwordCheck.js";

// Helper function to validate email
const validateEmail = (email) => {
  const validation = emailSchema.safeParse(email);
  return validation.success;
};

async function handleFailedLogin(email, req) {
  const failedAttemptsKey = `failed-login-attempts:${email}`;
  const lockoutKey = `account-locked:${email}`;

  const currentAttempts = await redisClient.get(failedAttemptsKey);
  const attempts = currentAttempts ? parseInt(currentAttempts) + 1 : 1;

  // Track IP-based attempts for CAPTCHA
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const ipFailedAttemptsKey = `failed-login-attempts-ip:${ip}`;
  const ipAttempts = await redisClient.get(ipFailedAttemptsKey);
  await redisClient.setEx(
    ipFailedAttemptsKey,
    900,
    ((ipAttempts ? parseInt(ipAttempts) : 0) + 1).toString()
  );

  if (attempts >= 5) {
    await redisClient.setEx(lockoutKey, 1800, "locked");

    const user = await User.findOne({ email });
    if (user) {
      const subject = "Account Locked - Security Alert";
      const html = getAccountLockoutHtml({ name: user.name, email });
      sendEmail({ email, subject, html }).catch(console.error);
    }

    await redisClient.del(failedAttemptsKey);
  } else {
    await redisClient.setEx(failedAttemptsKey, 900, attempts.toString());
  }
}

export const registerUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = registerSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const zodError = validation.error;
    let firstErrorMessage = "Validation Failed";
    let allErrors = [];

    if (zodError?.issues && Array.isArray(zodError.issues)) {
      allErrors = zodError.issues.map((issue) => ({
        field: issue.path ? issue.path.join(".") : "unknown",
        message: issue.message || "Validation Error",
        code: issue.code,
      }));
      firstErrorMessage = allErrors[0]?.message || "Validation Error";
    }

    return res.status(400).json({
      success: false,
      message: firstErrorMessage,
      errors: allErrors,
    });
  }

  const { name, email, password } = validation.data;

  // Check password breach
  const breachCheck = await checkPasswordBreach(password);
  if (breachCheck.breached) {
    return res.status(400).json({
      success: false,
      message: breachCheck.message,
      errors: [
        {
          field: "password",
          message: breachCheck.message,
          code: "BREACHED_PASSWORD",
        },
      ],
    });
  }

  const rateLimitKey = `register-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      success: false,
      message: "Too many requests, please try again later",
    });
  }

  const existingUser = await User.findOne({ email });
  const verifyToken = crypto.randomBytes(32).toString("hex");

  if (existingUser) {
    const existingUserKey = `existing-user-attempt:${verifyToken}`;
    await redisClient.set(existingUserKey, email, { EX: 300 });
    console.log(`Registration attempt for existing email: ${email}`);
  } else {
    const hashPassword = await bcrypt.hash(password, 10);
    const datatoStore = JSON.stringify({
      name,
      email,
      password: hashPassword,
    });

    const verifyKey = `verify-email:${verifyToken}`;
    await redisClient.set(verifyKey, datatoStore, { EX: 300 });

    const subject = "Verify your Email for Account Creation";
    const html = getVerifyEmailHtml({ email, token: verifyToken });
    await sendEmail({ email, subject, html });
  }

  await redisClient.set(rateLimitKey, "true", { EX: 60 });

  res.json({
    success: true,
    message:
      "If your email is valid, a verification link has been sent. It will expire in 5 minutes",
    data: { email },
  });
});

export const verifyUser = TryCatch(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Verification token is required",
      errorType: "MISSING_TOKEN",
    });
  }

  const existingUserKey = `existing-user-attempt:${token}`;
  const existingUserEmail = await redisClient.get(existingUserKey);

  if (existingUserEmail) {
    await redisClient.del(existingUserKey);
    return res.status(400).json({
      success: false,
      message: "An account with this email already exists. Please login instead.",
      errorType: "USER_ALREADY_EXISTS",
    });
  }

  const verifyKey = `verify-email:${token}`;
  const userDataJson = await redisClient.get(verifyKey);

  if (!userDataJson) {
    const usedTokenKey = `used-verify-token:${token}`;
    const wasUsed = await redisClient.get(usedTokenKey);

    if (wasUsed) {
      return res.status(400).json({
        success: false,
        message: "This verification link has already been used",
        errorType: "TOKEN_ALREADY_USED",
      });
    }

    return res.status(400).json({
      success: false,
      message: "This verification link is invalid or has expired. Please register again.",
      errorType: "TOKEN_EXPIRED_OR_INVALID",
    });
  }

  await redisClient.del(verifyKey);
  const userData = JSON.parse(userDataJson);
  const existingUser = await User.findOne({ email: userData.email });

  if (existingUser) {
    const usedTokenKey = `used-verify-token:${token}`;
    await redisClient.setEx(usedTokenKey, 86400, "true");

    return res.status(400).json({
      success: false,
      message: "An account with this email already exists. Please login instead.",
      errorType: "USER_ALREADY_EXISTS",
    });
  }

  const newUser = await User.create({
    name: userData.name,
    email: userData.email,
    password: userData.password,
  });

  const usedTokenKey = `used-verify-token:${token}`;
  await redisClient.setEx(usedTokenKey, 86400, "true");

  res.status(201).json({
    success: true,
    message:
      "Email verified successfully! Your account has been created. Please login to continue.",
    user: {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    },
  });
});

export const loginUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = loginSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const zodError = validation.error;
    let firstErrorMessage = "Validation Failed";
    let allErrors = [];

    if (zodError?.issues && Array.isArray(zodError.issues)) {
      allErrors = zodError.issues.map((issue) => ({
        field: issue.path ? issue.path.join(".") : "unknown",
        message: issue.message || "Validation Error",
        code: issue.code,
      }));
      firstErrorMessage = allErrors[0]?.message || "Validation Error";
    }

    return res.status(400).json({
      success: false,
      message: firstErrorMessage,
      errors: allErrors,
    });
  }

  const { email, password } = validation.data;
  const rateLimitKey = `login-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      success: false,
      message: "Too many requests, please try again later",
    });
  }

  const lockoutKey = `account-locked:${email}`;
  const failedAttemptsKey = `failed-login-attempts:${email}`;
  const isLocked = await redisClient.get(lockoutKey);

  if (isLocked) {
    const ttl = await redisClient.ttl(lockoutKey);
    const minutes = Math.ceil(ttl / 60);

    return res.status(423).json({
      success: false,
      message: `Account is locked due to too many failed login attempts. Please try again in ${minutes} minutes or reset your password.`,
      errorType: "ACCOUNT_LOCKED",
      lockoutMinutesRemaining: minutes,
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    await handleFailedLogin(email, req);

    // Track failed login attempt
    await trackLoginAttempt({
      email,
      success: false,
      ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
      userAgent: req.headers["user-agent"] || "Unknown",
      reason: "user_not_found",
    });

    return res.status(400).json({
      message: "Invalid credentials",
    });
  }

  const comparePassword = await bcrypt.compare(password, user.password);

  if (!comparePassword) {
    await handleFailedLogin(email, req);
    const currentAttempts = (await redisClient.get(failedAttemptsKey)) || "0";
    const attempts = parseInt(currentAttempts);

    // Track failed login attempt
    await trackLoginAttempt({
      userId: user._id,
      email,
      success: false,
      ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
      userAgent: req.headers["user-agent"] || "Unknown",
      reason: "invalid_password",
    });

    if (attempts >= 5) {
      return res.status(423).json({
        success: false,
        message:
          "Account has been locked due to too many failed login attempts. Please try again in 30 minutes or reset your password.",
        errorType: "ACCOUNT_LOCKED",
      });
    }

    const remainingAttempts = 5 - attempts;
    return res.status(400).json({
      message: "Invalid credentials",
      remainingAttempts,
      warning:
        remainingAttempts <= 2
          ? `Warning: ${remainingAttempts} attempt${
              remainingAttempts === 1 ? "" : "s"
            } remaining before account lockout`
          : undefined,
    });
  }

  await redisClient.del(failedAttemptsKey);

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpKey = `opt:${email}`;
  await redisClient.set(otpKey, JSON.stringify(otp), { EX: 300 });

  const subject = "OTP for Verification";
  const html = getOtpHtml({ email, otp });
  await sendEmail({ email, subject, html });

  await redisClient.set(rateLimitKey, "true", { EX: 60 });

  res.json({
    success: true,
    message:
      "If your Email is valid, an OTP has been sent to your email. It will expire in 5 minutes",
  });
});

export const verifyOtp = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = otpSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError = validation.error.issues[0];
    return res.status(400).json({
      success: false,
      message: firstError.message,
      errors: validation.error.issues,
    });
  }

  const { email, otp } = validation.data;

  // Check if account is locked due to too many OTP attempts
  const otpLockKey = `otp-locked:${email}`;
  const isOtpLocked = await redisClient.get(otpLockKey);

  if (isOtpLocked) {
    const ttl = await redisClient.ttl(otpLockKey);
    const minutes = Math.ceil(ttl / 60);

    return res.status(423).json({
      success: false,
      message: `Too many failed OTP attempts. Please try again in ${minutes} minutes.`,
      errorType: "OTP_LOCKED",
      lockoutMinutesRemaining: minutes,
    });
  }

  // Check OTP attempts
  const otpAttemptsKey = `otp-attempts:${email}`;
  const currentAttempts = await redisClient.get(otpAttemptsKey);
  const attempts = currentAttempts ? parseInt(currentAttempts) : 0;

  // Check if OTP exists
  const otpKey = `opt:${email}`;
  const storedOtpString = await redisClient.get(otpKey);

  if (!storedOtpString) {
    return res.status(400).json({
      message: "OTP Expired",
    });
  }

  const storedOtp = JSON.parse(storedOtpString);

  if (storedOtp !== otp) {
    // Increment failed attempts
    const newAttempts = attempts + 1;

    if (newAttempts >= 5) {
      // Lock OTP verification for 15 minutes
      await redisClient.setEx(otpLockKey, 900, "locked");
      await redisClient.del(otpAttemptsKey);
      await redisClient.del(otpKey); // Delete the OTP so it can't be used

      return res.status(423).json({
        success: false,
        message: "Too many failed attempts. OTP verification locked for 15 minutes.",
        errorType: "OTP_LOCKED",
      });
    } else {
      // Store attempts with 5 minute expiry
      await redisClient.setEx(otpAttemptsKey, 300, newAttempts.toString());

      const remainingAttempts = 5 - newAttempts;
      return res.status(400).json({
        message: "Invalid OTP",
        remainingAttempts,
        warning:
          remainingAttempts <= 2
            ? `Warning: ${remainingAttempts} attempt${
                remainingAttempts === 1 ? "" : "s"
              } remaining`
            : undefined,
      });
    }
  }

  // Success - clear all attempt tracking
  await redisClient.del(otpKey);
  await redisClient.del(otpAttemptsKey);

  let user = await User.findOne({ email });
  const tokenData = await generateToken(user._id, res);

  // Track successful login
  await trackLoginAttempt({
    userId: user._id,
    email: user.email,
    success: true,
    ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    userAgent: req.headers["user-agent"] || "Unknown",
  });

  // Send login notification
  try {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const userAgent = req.headers["user-agent"] || "Unknown";
    const device = getDeviceInfo(userAgent);

    const loginInfo = {
      time: new Date().toLocaleString(),
      ip: ip,
      location: "Unknown", // You can integrate IP geolocation service here
      device: device,
    };

    const subject = "New Login Alert - Security Notification";
    const html = getLoginNotificationHtml({
      name: user.name,
      email: user.email,
      loginInfo,
    });

    // Send asynchronously, don't wait
    sendEmail({ email: user.email, subject, html }).catch(console.error);
  } catch (error) {
    console.error("Failed to send login notification:", error);
    // Don't block login if notification fails
  }

  res.status(200).json({
    message: `Welcome ${user.name}`,
    user,
    sessionInfo: {
      sessionId: tokenData.sessionId,
      loginTime: new Date().toISOString(),
      csrfToken: tokenData.csrfToken,
    },
  });
});

export const resendOtp = TryCatch(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required",
    });
  }

  // Check if OTP is locked
  const otpLockKey = `otp-locked:${email}`;
  const isOtpLocked = await redisClient.get(otpLockKey);

  if (isOtpLocked) {
    const ttl = await redisClient.ttl(otpLockKey);
    const minutes = Math.ceil(ttl / 60);

    return res.status(423).json({
      success: false,
      message: `OTP verification is locked. Please try again in ${minutes} minutes.`,
    });
  }

  // Rate limit resend requests
  const resendRateLimitKey = `otp-resend-limit:${email}`;
  const resendAttempts = await redisClient.get(resendRateLimitKey);

  if (resendAttempts && parseInt(resendAttempts) >= 3) {
    return res.status(429).json({
      success: false,
      message: "Too many resend requests. Please try again later.",
    });
  }

  // Check if user exists
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid email address",
    });
  }

  // Clear old OTP attempts when resending
  const otpAttemptsKey = `otp-attempts:${email}`;
  await redisClient.del(otpAttemptsKey);

  // Generate new OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpKey = `opt:${email}`;
  await redisClient.set(otpKey, JSON.stringify(otp), { EX: 300 });

  // Send email
  const subject = "OTP for Verification";
  const html = getOtpHtml({ email, otp });
  await sendEmail({ email, subject, html });

  // Update resend attempts
  const currentResendAttempts = resendAttempts ? parseInt(resendAttempts) : 0;
  await redisClient.setEx(
    resendRateLimitKey,
    3600,
    (currentResendAttempts + 1).toString()
  );

  res.json({
    success: true,
    message: "New OTP has been sent to your email",
  });
});

export const myProfile = TryCatch(async (req, res) => {
  const user = req.user;
  const sessionId = req.sessionId;
  const sessionData = await redisClient.get(`session:${sessionId}`);

  let sessionInfo = null;
  if (sessionData) {
    const parsedSession = JSON.parse(sessionData);
    sessionInfo = {
      sessionId,
      loginTime: parsedSession.createdAt,
      lastActivity: parsedSession.lastActivity,
    };
  }

  res.status(200).json({
    user,
    sessionInfo,
  });
});

export const refreshToken = TryCatch(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }

  const decode = await verifyRefreshToken(refreshToken);

  if (!decode) {
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    res.clearCookie("csrfToken");

    return res.status(401).json({
      message: "Session Expired. Please login",
    });
  }

  generateAccessToken(decode.id, decode.sessionId, res);

  res.status(200).json({
    message: "Token Refreshed Successfully",
  });
});

export const logOutUser = TryCatch(async (req, res) => {
  const userId = req.user._id;
  await revokeRefreshToken(userId);

  res.clearCookie("refreshToken");
  res.clearCookie("accessToken");
  res.clearCookie("csrfToken");

  res.status(200).json({
    message: "Logged Out Successfully",
  });
});

export const refreshCSRF = TryCatch(async (req, res) => {
  const userId = req.user._id;
  const newCSRFToken = await generateCSRFToken(userId, res);

  res.json({
    message: "CSRF Token Refreshed Successfully",
    csrfToken: newCSRFToken,
  });
});

export const adminController = TryCatch(async (req, res) => {
  res.json({
    message: "Hello Admin",
  });
});

export const forgotPassword = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = forgotPasswordSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError = validation.error.issues[0];
    return res.status(400).json({
      success: false,
      message: firstError.message,
      errors: validation.error.issues,
    });
  }

  const { email } = validation.data;
  const rateLimitKey = `forgot-password-rate-limit:${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      success: false,
      message: "Too many requests, please try again later",
    });
  }

  const user = await User.findOne({ email });
  const successMessage =
    "If an account exists with this email, a password reset link has been sent.";

  if (!user) {
    return res.status(200).json({
      success: true,
      message: successMessage,
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetKey = `password-reset:${resetToken}`;

  await redisClient.set(
    resetKey,
    JSON.stringify({
      userId: user._id.toString(),
      email: user.email,
      createdAt: new Date().toISOString(),
    }),
    { EX: 900 }
  );

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  const subject = "Password Reset Request";
  const html = getPasswordResetHtml({
    name: user.name,
    resetUrl,
    email,
  });

  await sendEmail({ email: user.email, subject, html });
  await redisClient.set(rateLimitKey, "true", { EX: 300 });

  res.status(200).json({
    success: true,
    message: successMessage,
  });
});

export const resetPassword = TryCatch(async (req, res) => {
  const { token } = req.params;
  const sanitizedBody = sanitize(req.body);
  const { password, confirmPassword } = sanitizedBody;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Reset token is required",
    });
  }

  if (!password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password and confirm password are required",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match",
    });
  }

  const passwordValidation = passwordSchema.safeParse(password);
  if (!passwordValidation.success) {
    return res.status(400).json({
      success: false,
      message: passwordValidation.error.issues[0].message,
      errors: passwordValidation.error.issues,
    });
  }

  // Check password breach
  const breachCheck = await checkPasswordBreach(password);
  if (breachCheck.breached) {
    return res.status(400).json({
      success: false,
      message: breachCheck.message,
      errors: [
        {
          field: "password",
          message: breachCheck.message,
          code: "BREACHED_PASSWORD",
        },
      ],
    });
  }

  const resetKey = `password-reset:${token}`;
  const resetDataJson = await redisClient.get(resetKey);

  if (!resetDataJson) {
    return res.status(400).json({
      success: false,
      message: "Reset token is invalid or has expired",
    });
  }

  const resetData = JSON.parse(resetDataJson);
  const user = await User.findById(resetData.userId);

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "User not found",
    });
  }

  const isSameAsCurrentPassword = await bcrypt.compare(password, user.password);
  if (isSameAsCurrentPassword) {
    return res.status(400).json({
      success: false,
      message:
        "New password cannot be the same as your current password. Please choose a different password.",
    });
  }

  const passwordHistoryKey = `password-history:${user._id}`;
  const passwordHistoryJson = await redisClient.get(passwordHistoryKey);

  if (passwordHistoryJson) {
    const passwordHistory = JSON.parse(passwordHistoryJson);
    for (const oldPasswordHash of passwordHistory) {
      const isSameAsOldPassword = await bcrypt.compare(password, oldPasswordHash);
      if (isSameAsOldPassword) {
        return res.status(400).json({
          success: false,
          message:
            "This password has been used recently. Please choose a different password for security reasons.",
        });
      }
    }
  }

  // Before saving new password, invalidate all sessions
  await revokeRefreshToken(user._id);

  // Clear all session-related data
  const sessionPattern = `session:*`;
  const userSessions = await redisClient.keys(sessionPattern);
  for (const sessionKey of userSessions) {
    const sessionData = await redisClient.get(sessionKey);
    if (sessionData) {
      const parsed = JSON.parse(sessionData);
      if (parsed.userId === user._id.toString()) {
        await redisClient.del(sessionKey);
      }
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  let newPasswordHistory = [user.password];

  if (passwordHistoryJson) {
    const existingHistory = JSON.parse(passwordHistoryJson);
    newPasswordHistory = [user.password, ...existingHistory].slice(0, 3);
  }

  await redisClient.setEx(
    passwordHistoryKey,
    90 * 24 * 60 * 60,
    JSON.stringify(newPasswordHistory)
  );

  user.password = hashedPassword;
  await user.save();

  const lockoutKey = `account-locked:${user.email}`;
  const wasLocked = await redisClient.get(lockoutKey);
  if (wasLocked) {
    await redisClient.del(lockoutKey);
    console.log(`Account unlocked for ${user.email} after password reset`);
  }

  const failedAttemptsKey = `failed-login-attempts:${user.email}`;
  await redisClient.del(failedAttemptsKey);
  await redisClient.del(resetKey);

  const subject = "Password Reset Successful";
  const html = getPasswordResetSuccessHtml({
    name: user.name,
    email: user.email,
  });
  await sendEmail({ email: user.email, subject, html });

  res.status(200).json({
    success: true,
    message: "Password reset successful. Please login with your new password.",
  });
});

export const validateResetToken = TryCatch(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Reset token is required",
      valid: false,
    });
  }

  const resetKey = `password-reset:${token}`;
  const resetDataJson = await redisClient.get(resetKey);

  if (!resetDataJson) {
    return res.status(400).json({
      success: false,
      message: "Reset token is invalid or has expired",
      valid: false,
    });
  }

  res.status(200).json({
    success: true,
    message: "Token is valid",
    valid: true,
  });
});

export const requestEmailChange = TryCatch(async (req, res) => {
  const { newEmail, password } = req.body;
  const userId = req.user._id;

  // Validate new email
  if (!newEmail || !validateEmail(newEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address",
    });
  }

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: "Invalid password",
    });
  }

  // Check if new email is already in use
  const emailExists = await User.findOne({ email: newEmail });
  if (emailExists) {
    return res.status(400).json({
      success: false,
      message: "Email address is already in use",
    });
  }

  // Generate verification token
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 3600000); // 1 hour

  // Store token in Redis
  const emailChangeKey = `email-change:${token}`;
  await redisClient.setEx(
    emailChangeKey,
    3600,
    JSON.stringify({
      userId: userId.toString(),
      oldEmail: user.email,
      newEmail,
      name: user.name,
    })
  );

  // Send verification email to new address
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email-change/${token}`;
  const subject = "Verify Your New Email Address";
  const html = getEmailChangeVerificationHtml({
    name: user.name,
    verificationUrl,
    newEmail,
  });

  await sendEmail({ email: newEmail, subject, html });

  res.json({
    success: true,
    message: "Verification email sent to your new email address",
  });
});

export const verifyEmailChange = TryCatch(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Invalid verification token",
    });
  }

  // Get token data from Redis
  const emailChangeKey = `email-change:${token}`;
  const tokenData = await redisClient.get(emailChangeKey);

  if (!tokenData) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired verification token",
    });
  }

  const { userId, oldEmail, newEmail, name } = JSON.parse(tokenData);

  // Update user email
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  user.email = newEmail;
  await user.save();

  // Delete token
  await redisClient.del(emailChangeKey);

  // Send notification to old email
  const subject = "Your Email Address Has Been Changed";
  const html = getEmailChangeNotificationHtml({ name, oldEmail, newEmail });
  sendEmail({ email: oldEmail, subject, html }).catch(console.error);

  // Invalidate all sessions for security
  await revokeRefreshToken(userId);

  res.json({
    success: true,
    message: "Email address updated successfully. Please login with your new email.",
  });
});

export const getLoginHistory = TryCatch(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20 } = req.query;

  const loginHistory = await LoginHistory.find({ userId })
    .sort({ loginTime: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await LoginHistory.countDocuments({ userId });

  res.json({
    success: true,
    data: loginHistory,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total,
    },
  });
});
