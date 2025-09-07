export const MESSAGES = {
  // Success messages
  SUCCESS: {
    REGISTER: "Registration successful! Check your email.",
    LOGIN: "Login successful!",
    OTP_SENT: "Verification code sent!",
    OTP_VERIFIED: "Welcome!",
    PASSWORD_RESET_REQUESTED: "Password reset email sent!",
    PASSWORD_RESET: "Password reset successful!",
    LOGOUT: "Logged out successfully",
  },

  // Error messages
  ERROR: {
    INVALID_CREDENTIALS: "Invalid email or password",
    ACCOUNT_LOCKED: "Account locked for 30 minutes",
    OTP_EXPIRED: "Code expired. Please request a new one.",
    OTP_INVALID: "Invalid verification code",
    PASSWORD_SAME: "Choose a different password",
    PASSWORD_USED: "Password recently used",
    RATE_LIMITED: "Too many attempts. Try later.",
    GENERAL: "Something went wrong",
  },

  // Detailed messages (for UI display, not toasts)
  DETAILED: {
    ACCOUNT_LOCKED: {
      title: "Account Locked",
      description:
        "Too many failed login attempts. Your account has been temporarily locked for security.",
      duration: "30 minutes",
      actions: ["Wait for unlock", "Reset password"],
    },
    PASSWORD_REQUIREMENTS: {
      title: "Password Requirements",
      description: "Your password must meet all security requirements.",
    },
    EMAIL_SENT: {
      title: "Check Your Email",
      description: "We've sent you a verification link that will expire in 5 minutes.",
    },
  },

  // Server response mappings
  SERVER_TO_TOAST: {
    "Account has been locked due to too many failed login attempts. Please try again in 30 minutes or reset your password.":
      "Account locked for 30 minutes",
    "This password has been used recently. Please choose a different password for security reasons.":
      "Password recently used",
    "New password cannot be the same as your current password. Please choose a different password.":
      "Choose a different password",
    "If your Email is valid, an OTP has been sent to your email. It will expire in 5 minutes":
      "Verification code sent!",
  },
};
