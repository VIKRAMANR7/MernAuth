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

    // Optional: Add geolocation using a service like ipapi.co (free tier available)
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
