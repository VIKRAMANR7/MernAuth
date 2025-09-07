export const getOtpHtml = ({ email, otp }) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>{{APP_NAME}} Verification Code</title>
<style>
/* Base reset */
html, body {
margin: 0;
padding: 0;
}
body {
background: #f6f7fb;
color: #111;
-webkit-text-size-adjust: 100%;
-ms-text-size-adjust: 100%;
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'Apple Color
Emoji','Segoe UI Emoji','Segoe UI Symbol', sans-serif;
}
table {
border-collapse: collapse;
}
img {
border: 0;
line-height: 100%;
outline: none;
text-decoration: none;
display: block;
max-width: 100%;
height: auto;
}
/* Layout */
.wrapper {
width: 100%;
background: #f6f7fb;
}
.outer {
width: 100%;
}
.container {
width: 600px;
max-width: 600px;
background: #ffffff;
border-radius: 12px;
overflow: hidden;
border: 1px solid #e9ecf3;
}
.p-24 {
padding: 24px;
}
.p-32 {
padding: 32px;
}
.header {
background: #111827;
padding: 18px 24px;
text-align: center;
}
.brand {
display: inline-block;
color: #ffffff;
font-weight: 700;
font-size: 16px;
letter-spacing: 0.3px;

text-decoration: none;
}
.title {
margin: 0 0 12px 0;
font-size: 22px;
line-height: 1.3;
color: #111;
font-weight: 700;
}
.text {
margin: 0 0 16px 0;
font-size: 15px;
line-height: 1.6;
color: #444;
}
.muted {
color: #555;
font-size: 14px;
line-height: 1.6;
margin: 0 0 12px 0;
}
/* OTP badge */
.otp-wrap {
margin: 20px 0;
width: 100%;
}
.otp {
display: inline-block;
background: #f3f4f6;
border: 1px solid #e5e7eb;
border-radius: 10px;
padding: 14px 18px;
font-size: 32px;
letter-spacing: 10px;
font-weight: 700;
color: #111;
font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
/* Button (optional) */
.btn {
display: inline-block;
background: #111827;
color: #ffffff !important;
text-decoration: none;
padding: 12px 18px;
border-radius: 8px;
font-weight: 600;
font-size: 14px;
}
/* Footer */
.footer {
text-align: center;
color: #6b7280;
font-size: 12px;
line-height: 1.6;
padding: 16px 24px 0 24px;
}
/* Responsive */
@media only screen and (max-width: 600px) {
.container {
width: 100% !important;
}
.p-32 {
padding: 24px !important;

}
.otp {
font-size: 28px !important;
letter-spacing: 6px !important;
}
}
</style>
</head>
<body>
<table role="presentation" class="wrapper" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center" class="p-24">
<table role="presentation" class="container" border="0" cellspacing="0" cellpadding="0">
<!-- Header -->
<tr>
<td class="header">
<span class="brand">Authentication App</span>
</td>
</tr>
<!-- Body -->
<tr>
<td class="p-32">
<h1 class="title">Verify your email - ${email}</h1>
<p class="text">
Use the verification code below to complete your sign-in to Authentication App.
</p>
<!-- OTP -->
<table role="presentation" class="otp-wrap" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center">
<div class="otp">${otp}</div>
</td>
</tr>
</table>
<p class="muted">This code will expire in <strong>5 minutes</strong>.</p>
<p class="muted">If this wasn’t initiated, this email can be safely ignored.</p>
</td>
</tr>
<!-- Footer -->
<tr>
<td class="footer">
© 2025 Authentication App. All rights reserved.
</td>
</tr>
<tr>
<td height="16" aria-hidden="true"></td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>
`;
  return html;
};
export const getVerifyEmailHtml = ({ email, token }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const verifyUrl = `${baseUrl.replace(/\/+$/, "")}/verify/${encodeURIComponent(token)}`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${appName} Verify Your Account</title>
<style>
/* Base reset */
html, body { margin: 0; padding: 0; }
body {
background: #f6f7fb;
color: #111;
-webkit-text-size-adjust: 100%;
-ms-text-size-adjust: 100%;
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'Apple Color
Emoji','Segoe UI Emoji','Segoe UI Symbol', sans-serif;
}
table { border-collapse: collapse; }
img {
border: 0;
line-height: 100%;
outline: none;
text-decoration: none;
display: block;
max-width: 100%;
height: auto;
}
/* Layout */
.wrapper { width: 100%; background: #f6f7fb; }
.container {
width: 600px;
max-width: 600px;
background: #ffffff;
border-radius: 12px;
overflow: hidden;
border: 1px solid #e9ecf3;
}
.p-24 { padding: 24px; }
.p-32 { padding: 32px; }
.header {
background: #111827;
padding: 18px 24px;
text-align: center;
}
.brand {
display: inline-block;
color: #ffffff;
font-weight: 700;
font-size: 16px;
letter-spacing: 0.3px;
text-decoration: none;
}
.title {
margin: 0 0 12px 0;
font-size: 22px;
line-height: 1.3;
color: #111;
font-weight: 700;
}
.text {
margin: 0 16px 16px 0;
font-size: 15px;
line-height: 1.6;
color: #444;

}
.muted {
color: #555;
font-size: 14px;
line-height: 1.6;
margin: 0 0 12px 0;
}
/* Button */
.btn {
display: inline-block;
background: #111827;
color: #ffffff !important;
text-decoration: none;
padding: 12px 18px;
border-radius: 8px;
font-weight: 600;
font-size: 14px;
}
/* Footer */
.footer {
text-align: center;
color: #6b7280;
font-size: 12px;
line-height: 1.6;
padding: 16px 24px 0 24px;
}
/* Link fallback */
.link {
color: #111827;
text-decoration: underline;
word-break: break-all;
}
/* Responsive */
@media only screen and (max-width: 600px) {
.container { width: 100% !important; }
.p-32 { padding: 24px !important; }
}
</style>
</head>
<body>
<table role="presentation" class="wrapper" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center" class="p-24">
<table role="presentation" class="container" border="0" cellspacing="0" cellpadding="0">
<!-- Header -->
<tr>
<td class="header">
<span class="brand">${appName}</span>
</td>
</tr>
<!-- Body -->
<tr>
<td class="p-32">
<h1 class="title">Verify your account - ${email}</h1>
<p class="text">
Thanks for registering with ${appName}. Click the button below to verify your account.
</p>
<!-- Button -->
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 16px 0
20px 0;">
<tr>
<td align="center">

<a class="btn" href="${verifyUrl}" target="_blank" rel="noopener">Verify account</a>
</td>
</tr>
</table>
<p class="muted">
If the button doesn’t work, copy and paste this link into your browser:
</p>
<p class="muted">
<a class="link" href="${verifyUrl}" target="_blank" rel="noopener">${verifyUrl}</a>
</p>
<p class="muted">
If this wasn’t you, you can safely ignore this email.
</p>
</td>
</tr>
<!-- Footer -->
<tr>
<td class="footer">
© ${new Date().getFullYear()} ${appName}. All rights reserved.
</td>
</tr>
<tr>
<td height="16" aria-hidden="true"></td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
  return html;
};

export const getPasswordResetHtml = ({ name, resetUrl, email }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${appName} Password Reset Request</title>
<style>
/* Base reset */
html, body { margin: 0; padding: 0; }
body {
  background: #f6f7fb;
  color: #111;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol', sans-serif;
}
table { border-collapse: collapse; }
img {
  border: 0;
  line-height: 100%;
  outline: none;
  text-decoration: none;
  display: block;
  max-width: 100%;
  height: auto;
}
/* Layout */
.wrapper { width: 100%; background: #f6f7fb; }
.container {
  width: 600px;
  max-width: 600px;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e9ecf3;
}
.p-24 { padding: 24px; }
.p-32 { padding: 32px; }
.header {
  background: #111827;
  padding: 18px 24px;
  text-align: center;
}
.brand {
  display: inline-block;
  color: #ffffff;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.3px;
  text-decoration: none;
}
.title {
  margin: 0 0 12px 0;
  font-size: 22px;
  line-height: 1.3;
  color: #111;
  font-weight: 700;
}
.text {
  margin: 0 0 16px 0;
  font-size: 15px;
  line-height: 1.6;
  color: #444;
}
.muted {
  color: #555;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 12px 0;
}
/* Button */
.btn {
  display: inline-block;
  background: #111827;
  color: #ffffff !important;
  text-decoration: none;
  padding: 12px 18px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
}
/* Warning box */
.warning-box {
  background: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}
.warning-text {
  color: #92400e;
  font-size: 14px;
  margin: 0;
}
/* Footer */
.footer {
  text-align: center;
  color: #6b7280;
  font-size: 12px;
  line-height: 1.6;
  padding: 16px 24px 0 24px;
}
/* Link fallback */
.link {
  color: #111827;
  text-decoration: underline;
  word-break: break-all;
}
/* List */
.security-list {
  margin: 16px 0;
  padding-left: 20px;
}
.security-list li {
  color: #444;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 8px;
}
/* Responsive */
@media only screen and (max-width: 600px) {
  .container { width: 100% !important; }
  .p-32 { padding: 24px !important; }
}
</style>
</head>
<body>
<table role="presentation" class="wrapper" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center" class="p-24">
<table role="presentation" class="container" border="0" cellspacing="0" cellpadding="0">
<!-- Header -->
<tr>
<td class="header">
<span class="brand">${appName}</span>
</td>
</tr>
<!-- Body -->
<tr>
<td class="p-32">
<h1 class="title">Password Reset Request</h1>
<p class="text">
Hello ${name},
</p>
<p class="text">
We received a request to reset your password for your account associated with <strong>${email}</strong>.
</p>
<p class="text">
To reset your password, please click the button below:
</p>
<!-- Button -->
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 16px 0 20px 0;">
<tr>
<td align="center">
<a class="btn" href="${resetUrl}" target="_blank" rel="noopener">Reset Password</a>
</td>
</tr>
</table>
<p class="muted">
If the button doesn't work, copy and paste this link into your browser:
</p>
<p class="muted">
<a class="link" href="${resetUrl}" target="_blank" rel="noopener">${resetUrl}</a>
</p>
<div class="warning-box">
<p class="warning-text">
<strong>⚠️ Important:</strong> This link will expire in 15 minutes for security reasons. If you didn't request a password reset, please ignore this email.
</p>
</div>
<p class="text">
For security reasons, we recommend:
</p>
<ul class="security-list">
<li>Using a strong, unique password</li>
<li>Not sharing your password with anyone</li>
<li>Enabling two-factor authentication if available</li>
</ul>
</td>
</tr>
<!-- Footer -->
<tr>
<td class="footer">
© ${new Date().getFullYear()} ${appName}. All rights reserved.
</td>
</tr>
<tr>
<td height="16" aria-hidden="true"></td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
  return html;
};

export const getPasswordResetSuccessHtml = ({ name, email }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const loginUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${appName} Password Reset Successful</title>
<style>
/* Base reset */
html, body { margin: 0; padding: 0; }
body {
  background: #f6f7fb;
  color: #111;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol', sans-serif;
}
table { border-collapse: collapse; }
img {
  border: 0;
  line-height: 100%;
  outline: none;
  text-decoration: none;
  display: block;
  max-width: 100%;
  height: auto;
}
/* Layout */
.wrapper { width: 100%; background: #f6f7fb; }
.container {
  width: 600px;
  max-width: 600px;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e9ecf3;
}
.p-24 { padding: 24px; }
.p-32 { padding: 32px; }
.header {
  background: #10b981;
  padding: 18px 24px;
  text-align: center;
}
.brand {
  display: inline-block;
  color: #ffffff;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.3px;
  text-decoration: none;
}
.success-icon {
  font-size: 48px;
  color: #ffffff;
  margin-bottom: 8px;
}
.title {
  margin: 0 0 12px 0;
  font-size: 22px;
  line-height: 1.3;
  color: #111;
  font-weight: 700;
}
.text {
  margin: 0 0 16px 0;
  font-size: 15px;
  line-height: 1.6;
  color: #444;
}
.muted {
  color: #555;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 12px 0;
}
/* Button */
.btn {
  display: inline-block;
  background: #111827;
  color: #ffffff !important;
  text-decoration: none;
  padding: 12px 18px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
}
/* Info box */
.info-box {
  background: #eff6ff;
  border: 1px solid #3b82f6;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}
.info-text {
  color: #1e40af;
  font-size: 14px;
  margin: 0;
}
/* Footer */
.footer {
  text-align: center;
  color: #6b7280;
  font-size: 12px;
  line-height: 1.6;
  padding: 16px 24px 0 24px;
}
/* Responsive */
@media only screen and (max-width: 600px) {
  .container { width: 100% !important; }
  .p-32 { padding: 24px !important; }
  .success-icon { font-size: 36px !important; }
}
</style>
</head>
<body>
<table role="presentation" class="wrapper" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center" class="p-24">
<table role="presentation" class="container" border="0" cellspacing="0" cellpadding="0">
<!-- Header -->
<tr>
<td class="header">
<div class="success-icon">✓</div>
<span class="brand">${appName}</span>
</td>
</tr>
<!-- Body -->
<tr>
<td class="p-32">
<h1 class="title">Password Reset Successful</h1>
<p class="text">
Hello ${name},
</p>
<p class="text">
Your password has been successfully reset for the account associated with <strong>${email}</strong>.
</p>
<div class="info-box">
<p class="info-text">
<strong>ℹ️ Security Notice:</strong> For your security, all active sessions have been logged out. Please log in again with your new password.
</p>
</div>
<p class="text">
You can now log in to your account using your new password:
</p>
<!-- Button -->
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 16px 0 20px 0;">
<tr>
<td align="center">
<a class="btn" href="${loginUrl}/login" target="_blank" rel="noopener">Go to Login</a>
</td>
</tr>
</table>
<p class="text">
<strong>Didn't make this change?</strong>
</p>
<p class="text">
If you didn't reset your password, please contact our support team immediately at support@${appName
    .toLowerCase()
    .replace(/\s+/g, "")}.com
</p>
</td>
</tr>
<!-- Footer -->
<tr>
<td class="footer">
© ${new Date().getFullYear()} ${appName}. All rights reserved.
</td>
</tr>
<tr>
<td height="16" aria-hidden="true"></td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
  return html;
};

export const getAccountLockoutHtml = ({ name, email }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const forgotPasswordUrl = `${process.env.FRONTEND_URL}/forgot-password`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${appName} Account Locked - Security Alert</title>
<style>
/* Base reset */
html, body { margin: 0; padding: 0; }
body {
  background: #f6f7fb;
  color: #111;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol', sans-serif;
}
table { border-collapse: collapse; }
img {
  border: 0;
  line-height: 100%;
  outline: none;
  text-decoration: none;
  display: block;
  max-width: 100%;
  height: auto;
}
/* Layout */
.wrapper { width: 100%; background: #f6f7fb; }
.container {
  width: 600px;
  max-width: 600px;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e9ecf3;
}
.p-24 { padding: 24px; }
.p-32 { padding: 32px; }
.header {
  background: #ef4444;
  padding: 18px 24px;
  text-align: center;
}
.brand {
  display: inline-block;
  color: #ffffff;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.3px;
  text-decoration: none;
}
.alert-icon {
  font-size: 48px;
  color: #ffffff;
  margin-bottom: 8px;
}
.title {
  margin: 0 0 12px 0;
  font-size: 22px;
  line-height: 1.3;
  color: #111;
  font-weight: 700;
}
.text {
  margin: 0 0 16px 0;
  font-size: 15px;
  line-height: 1.6;
  color: #444;
}
/* Button */
.btn {
  display: inline-block;
  background: #111827;
  color: #ffffff !important;
  text-decoration: none;
  padding: 12px 18px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
}
/* Alert box */
.alert-box {
  background: #fee2e2;
  border: 1px solid #ef4444;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}
.alert-text {
  color: #991b1b;
  font-size: 14px;
  margin: 0;
}
/* Info list */
.info-list {
  margin: 16px 0;
  padding-left: 20px;
}
.info-list li {
  color: #444;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 8px;
}
/* Footer */
.footer {
  text-align: center;
  color: #6b7280;
  font-size: 12px;
  line-height: 1.6;
  padding: 16px 24px 0 24px;
}
/* Responsive */
@media only screen and (max-width: 600px) {
  .container { width: 100% !important; }
  .p-32 { padding: 24px !important; }
  .alert-icon { font-size: 36px !important; }
}
</style>
</head>
<body>
<table role="presentation" class="wrapper" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr>
<td align="center" class="p-24">
<table role="presentation" class="container" border="0" cellspacing="0" cellpadding="0">
<!-- Header -->
<tr>
<td class="header">
<div class="alert-icon">⚠️</div>
<span class="brand">${appName}</span>
</td>
</tr>
<!-- Body -->
<tr>
<td class="p-32">
<h1 class="title">Account Locked - Security Alert</h1>
<p class="text">
Hello ${name},
</p>
<p class="text">
Your account associated with <strong>${email}</strong> has been temporarily locked due to multiple failed login attempts.
</p>
<div class="alert-box">
<p class="alert-text">
<strong>⚠️ Security Alert:</strong> Your account will be automatically unlocked in <strong>30 minutes</strong>, or you can reset your password immediately to regain access.
</p>
</div>
<p class="text">
<strong>What happened?</strong>
</p>
<ul class="info-list">
<li>Multiple incorrect password attempts were detected</li>
<li>Your account was locked to protect against unauthorized access</li>
<li>Time of lockout: ${new Date().toLocaleString()}</li>
</ul>
<p class="text">
<strong>What should you do?</strong>
</p>
<ul class="info-list">
<li>If this was you: Wait 30 minutes or reset your password</li>
<li>If this wasn't you: Reset your password immediately and review your account security</li>
</ul>
<!-- Button -->
<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 16px 0 20px 0;">
<tr>
<td align="center">
<a class="btn" href="${forgotPasswordUrl}" target="_blank" rel="noopener">Reset Password</a>
</td>
</tr>
</table>
<p class="text">
If you have any concerns about your account security, please contact our support team.
</p>
</td>
</tr>
<!-- Footer -->
<tr>
<td class="footer">
© ${new Date().getFullYear()} ${appName}. All rights reserved.
</td>
</tr>
<tr>
<td height="16" aria-hidden="true"></td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
  return html;
};

export const getLoginNotificationHtml = ({ name, email, loginInfo }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const supportEmail = `support@${appName.toLowerCase().replace(/\s+/g, "")}.com`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>New Login Detected</title>
<style>
body { margin: 0; padding: 0; background: #f6f7fb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
.wrapper { width: 100%; background: #f6f7fb; }
.container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #e9ecf3; }
.header { background: #3b82f6; padding: 24px; text-align: center; color: #fff; }
.content { padding: 32px; }
.info-box { background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 20px 0; }
.info-row { display: flex; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
.info-row:last-child { border-bottom: none; }
.info-label { font-weight: 600; color: #374151; min-width: 120px; }
.info-value { color: #6b7280; }
.warning-box { background: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 16px; margin: 20px 0; }
.warning-text { color: #92400e; font-size: 14px; margin: 0; }
.btn { display: inline-block; background: #ef4444; color: #fff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; margin-top: 16px; }
.footer { text-align: center; color: #6b7280; font-size: 12px; padding: 24px; }
</style>
</head>
<body>
<div class="wrapper">
<div class="container">
<div class="header">
<h1 style="margin: 0; font-size: 24px;">New Login Detected</h1>
</div>
<div class="content">
<p>Hello ${name},</p>
<p>A new login to your account <strong>${email}</strong> was detected.</p>
<div class="info-box">
<h3 style="margin: 0 0 16px 0; color: #111827;">Login Details:</h3>
<div class="info-row">
<div class="info-label">Time:</div>
<div class="info-value">${loginInfo.time}</div>
</div>
<div class="info-row">
<div class="info-label">IP Address:</div>
<div class="info-value">${loginInfo.ip}</div>
</div>
<div class="info-row">
<div class="info-label">Location:</div>
<div class="info-value">${loginInfo.location || "Unknown"}</div>
</div>
<div class="info-row">
<div class="info-label">Device:</div>
<div class="info-value">${loginInfo.device || "Unknown"}</div>
</div>
</div>
<div class="warning-box">
<p class="warning-text"><strong>⚠️ Wasn't you?</strong> If you don't recognize this login, your account may be compromised.</p>
</div>
<p><strong>Secure your account now:</strong></p>
<a href="${process.env.FRONTEND_URL}/forgot-password" class="btn">Change Password</a>
<p style="margin-top: 24px; font-size: 14px; color: #6b7280;">
If this was you, you can safely ignore this email. We sent this notification to keep your account secure.
</p>
</div>
<div class="footer">
<p>© ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
<p>Questions? Contact us at ${supportEmail}</p>
</div>
</div>
</div>
</body>
</html>`;
  return html;
};

export const getEmailChangeVerificationHtml = ({ name, verificationUrl, newEmail }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Verify Email Change</title>
<style>
body { margin: 0; padding: 0; background: #f6f7fb; font-family: -apple-system, sans-serif; }
.container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; }
.header { background: #3b82f6; padding: 24px; text-align: center; color: #fff; border-radius: 12px 12px 0 0; }
.content { padding: 32px; }
.warning-box { background: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 16px; margin: 20px 0; }
.btn { display: inline-block; background: #3b82f6; color: #fff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; }
</style>
</head>
<body>
<div class="container">
<div class="header">
<h1 style="margin: 0;">Verify Email Change</h1>
</div>
<div class="content">
<p>Hi ${name},</p>
<p>You requested to change your email address to <strong>${newEmail}</strong>.</p>
<div class="warning-box">
<p style="margin: 0;"><strong>⚠️ Important:</strong> If you didn't request this change, your account may be compromised. Please change your password immediately.</p>
</div>
<p>To confirm this change, please click the button below:</p>
<p style="text-align: center; margin: 30px 0;">
<a href="${verificationUrl}" class="btn">Confirm Email Change</a>
</p>
<p>This link will expire in 1 hour for security reasons.</p>
<p>Best regards,<br>${appName} Team</p>
</div>
</div>
</body>
</html>`;
  return html;
};

export const getEmailChangeNotificationHtml = ({ name, oldEmail, newEmail }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Email Address Changed</title>
<style>
body { margin: 0; padding: 0; background: #f6f7fb; font-family: -apple-system, sans-serif; }
.container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; }
.header { background: #ef4444; padding: 24px; text-align: center; color: #fff; border-radius: 12px 12px 0 0; }
.content { padding: 32px; }
.info-box { background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 20px 0; }
</style>
</head>
<body>
<div class="container">
<div class="header">
<h1 style="margin: 0;">Email Address Changed</h1>
</div>
<div class="content">
<p>Hi ${name},</p>
<p>This is to notify you that your email address has been changed.</p>
<div class="info-box">
<p style="margin: 0 0 8px 0;"><strong>Old Email:</strong> ${oldEmail}</p>
<p style="margin: 0;"><strong>New Email:</strong> ${newEmail}</p>
</div>
<p><strong>Didn't make this change?</strong> Your account may be compromised. Please contact support immediately.</p>
<p>Best regards,<br>${appName} Team</p>
</div>
</div>
</body>
</html>`;
  return html;
};
