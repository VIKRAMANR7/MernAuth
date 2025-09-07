import express from "express";
import { verifyCSRFToken } from "../configs/csrfMiddleware.js";
import {
  adminController,
  forgotPassword,
  getLoginHistory,
  loginUser,
  logOutUser,
  myProfile,
  refreshCSRF,
  refreshToken,
  registerUser,
  requestEmailChange,
  resendOtp,
  resetPassword,
  validateResetToken,
  verifyEmailChange,
  verifyOtp,
  verifyUser,
} from "../controllers/userController.js";
import { verifyCaptcha } from "../middleware/captcha.js";
import { authorizedAdmin, isAuth } from "../middleware/isAuth.js";

const userRouter = express.Router();

// Authentication routes
userRouter.post("/register", registerUser);
userRouter.post("/verify/:token", verifyUser);
userRouter.post("/login", verifyCaptcha, loginUser);
userRouter.post("/verify", verifyCaptcha, verifyOtp);

// Password reset routes
userRouter.post("/forgot-password", forgotPassword);
userRouter.get("/validate-reset-token/:token", validateResetToken);
userRouter.post("/reset-password/:token", resetPassword);
userRouter.post("/resend-otp", resendOtp);

// Protected routes
userRouter.get("/me", isAuth, myProfile);
userRouter.post("/refresh", refreshToken);
userRouter.post("/logout", isAuth, verifyCSRFToken, logOutUser);
userRouter.post("/refresh-csrf", isAuth, refreshCSRF);

// Email change routes (protected)
userRouter.post("/request-email-change", isAuth, verifyCSRFToken, requestEmailChange);
userRouter.post("/verify-email-change/:token", verifyEmailChange);

// Login history route (protected)
userRouter.get("/login-history", isAuth, getLoginHistory);

// Admin routes
userRouter.get("/admin", isAuth, authorizedAdmin, adminController);

export default userRouter;
