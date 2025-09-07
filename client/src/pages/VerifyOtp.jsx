import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AlertBox from "../components/AlertBox";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import { KeyIcon } from "../components/Icons";
import SubmitButton from "../components/SubmitButton";
import { AppData } from "../context/AppContext";
import { showToast } from "../lib/toastHandler";
import { server } from "../main";

export default function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();
  const { setIsAuth, setUser } = AppData();

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 6) {
      setOtp(value);
      if (error) setError("");
      if (alert) setAlert(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAlert(null);

    const email = localStorage.getItem("email");

    if (!email) {
      showToast.error("Please login again");
      navigate("/login");
      return;
    }

    try {
      const { data } = await axios.post(
        `${server}/api/v1/verify`,
        { email, otp },
        { withCredentials: true }
      );

      showToast.success(data.message);
      setIsAuth(true);
      setUser(data.user);
      localStorage.removeItem("email");
      navigate("/");
    } catch (error) {
      const errorData = error.response?.data;
      const errorMessage = errorData?.message || "Invalid OTP";

      setError(errorMessage);

      // Handle locked account
      if (errorData?.errorType === "OTP_LOCKED") {
        setAlert({
          type: "error",
          title: "Too Many Attempts",
          message: errorMessage,
          minutesRemaining: errorData.lockoutMinutesRemaining,
        });
      }
      // Handle remaining attempts warning
      else if (errorData?.warning) {
        setAlert({
          type: "warning",
          message: errorData.warning,
        });
      }

      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    const email = localStorage.getItem("email");
    if (!email) {
      showToast.error("Please login again");
      navigate("/login");
      return;
    }

    setLoading(true);
    setAlert(null);

    try {
      const { data } = await axios.post(`${server}/api/v1/resend-otp`, { email });
      showToast.success(data.message);
      setOtp("");
      setError("");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to resend code";
      showToast.error(errorMessage);

      if (error.response?.status === 423) {
        setAlert({
          type: "error",
          message: errorMessage,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your account"
      subtitle="We've sent a verification code to your email"
    >
      <div className="text-center mb-6">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-indigo-100">
          <KeyIcon />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {alert && <AlertBox alert={alert} />}

        <FormInput
          id="otp"
          type="text"
          label="Enter OTP Code"
          value={otp}
          onChange={handleOtpChange}
          error={error}
          placeholder="000000"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength="6"
          required
          className="text-center text-lg font-semibold tracking-widest"
        />

        <SubmitButton
          loading={loading}
          disabled={loading || otp.length !== 6}
          loadingText="Verifying..."
        >
          Verify OTP
        </SubmitButton>

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-600">
            Didn't receive the code?{" "}
            <button
              type="button"
              onClick={resendOtp}
              disabled={loading}
              className="font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
            >
              Resend OTP
            </button>
          </p>
          <Link to="/login" className="block text-sm text-gray-600 hover:text-gray-800">
            Back to login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
