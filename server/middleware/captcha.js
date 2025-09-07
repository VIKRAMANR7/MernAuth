import axios from "axios";

export const verifyCaptcha = async (req, res, next) => {
  // Check if CAPTCHA is required based on failed attempts
  const { email } = req.body;
  const captchaRequired = await checkIfCaptchaRequired(email, req.ip);

  if (!captchaRequired) {
    return next();
  }

  const captchaToken = req.body.captchaToken;

  if (!captchaToken) {
    return res.status(400).json({
      success: false,
      message: "Please complete the CAPTCHA",
      captchaRequired: true,
    });
  }

  try {
    const response = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: captchaToken,
          remoteip: req.ip,
        },
      }
    );

    if (!response.data.success || response.data.score < 0.5) {
      return res.status(400).json({
        success: false,
        message: "CAPTCHA verification failed. Please try again.",
        captchaRequired: true,
      });
    }

    next();
  } catch (error) {
    console.error("CAPTCHA verification error:", error);
    return res.status(500).json({
      success: false,
      message: "CAPTCHA verification failed",
    });
  }
};

async function checkIfCaptchaRequired(email, ip) {
  const failedAttemptsKey = `failed-login-attempts:${email}`;
  const ipFailedAttemptsKey = `failed-login-attempts-ip:${ip}`;

  const emailAttempts = await redisClient.get(failedAttemptsKey);
  const ipAttempts = await redisClient.get(ipFailedAttemptsKey);

  return (
    (emailAttempts && parseInt(emailAttempts) >= 3) ||
    (ipAttempts && parseInt(ipAttempts) >= 5)
  );
}

import LoginHistory from "../models/LoginHistory.js";
import { getDeviceInfo } from "./deviceInfo.js";

export const trackLoginAttempt = async ({
  userId = null,
  email,
  success,
  ip,
  userAgent,
  reason = null,
}) => {
  try {
    const device = getDeviceInfo(userAgent);

    let location = { country: "Unknown", city: "Unknown", region: "Unknown" };
    try {
      const geoResponse = await axios.get(`https://ipapi.co/${ip}/json/`);
      if (geoResponse.data) {
        location = {
          country: geoResponse.data.country_name || "Unknown",
          city: geoResponse.data.city || "Unknown",
          region: geoResponse.data.region || "Unknown",
        };
      }
    } catch (geoError) {
      console.log("Geolocation failed, using defaults");
    }

    await LoginHistory.create({
      userId,
      email,
      success,
      ip,
      userAgent,
      device,
      location,
      reason,
    });
  } catch (error) {
    console.error("Failed to track login attempt:", error);
  }
};
