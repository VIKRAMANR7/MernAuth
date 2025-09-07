import axios from "axios";
import crypto from "crypto";

export const checkPasswordBreach = async (password) => {
  try {
    // Create SHA-1 hash of password
    const sha1Hash = crypto
      .createHash("sha1")
      .update(password)
      .digest("hex")
      .toUpperCase();

    // Get first 5 characters for k-anonymity
    const hashPrefix = sha1Hash.substring(0, 5);
    const hashSuffix = sha1Hash.substring(5);

    // Query Have I Been Pwned API
    const response = await axios.get(
      `https://api.pwnedpasswords.com/range/${hashPrefix}`,
      {
        headers: {
          "User-Agent": "MernAuth-Security-Check",
        },
        timeout: 5000, // 5 second timeout
      }
    );

    // Check if our hash suffix appears in the response
    const hashes = response.data.split("\n");

    for (const hashEntry of hashes) {
      const [suffix, count] = hashEntry.split(":");
      if (suffix === hashSuffix) {
        return {
          breached: true,
          count: parseInt(count),
          message: `This password has been found in ${count} data breaches and should not be used.`,
        };
      }
    }

    return { breached: false };
  } catch (error) {
    console.error("Password breach check failed:", error);
    // Don't block registration if the check fails
    return { breached: false, error: true };
  }
};
