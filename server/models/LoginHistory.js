import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    loginTime: {
      type: Date,
      default: Date.now,
    },
    success: {
      type: Boolean,
      required: true,
    },
    ip: {
      type: String,
      required: true,
    },
    userAgent: {
      type: String,
      required: true,
    },
    device: {
      type: String,
      required: true,
    },
    location: {
      country: String,
      city: String,
      region: String,
    },
    reason: {
      type: String,
      // For failed logins: "invalid_password", "account_locked", "otp_failed"
    },
  },
  { timestamps: true }
);

// Index for efficient queries
loginHistorySchema.index({ userId: 1, loginTime: -1 });
loginHistorySchema.index({ email: 1, loginTime: -1 });

const LoginHistory = mongoose.model("LoginHistory", loginHistorySchema);
export default LoginHistory;
