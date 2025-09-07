import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AlertBox from "../components/AlertBox";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import { ExclamationIcon } from "../components/Icons";
import Loading from "../components/Loading";
import PasswordStrengthIndicator from "../components/PasswordStrengthIndicator";
import SubmitButton from "../components/SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";
import { showToast } from "../lib/toastHandler";
import { server } from "../main";

export default function ResetPassword() {
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [alert, setAlert] = useState(null);
  const { token } = useParams();
  const navigate = useNavigate();

  const {
    formData,
    errors,
    loading,
    handleChange,
    handleSubmit,
    hasErrors,
    validateField,
  } = useAuthForm({ password: "", confirmPassword: "" });

  useEffect(() => {
    const validateToken = async () => {
      try {
        const { data } = await axios.get(
          `${server}/api/v1/validate-reset-token/${token}`
        );
        if (data.valid) {
          setTokenValid(true);
        }
      } catch (error) {
        setTokenValid(false);
        showToast.error("Invalid or expired reset link");
        console.error(error);
      } finally {
        setValidating(false);
      }
    };

    validateToken();
  }, [token]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (formData.password !== formData.confirmPassword) {
      showToast.error("Passwords do not match");
      return;
    }

    const result = await handleSubmit(`reset-password/${token}`, {
      onSuccess: () => {
        setTimeout(() => navigate("/login"), 2000);
      },
      defaultError: "Failed to reset password",
    });

    // Handle breached password specifically
    if (!result.success && result.error?.response?.data?.errors) {
      const breachError = result.error.response.data.errors.find(
        (err) => err.code === "BREACHED_PASSWORD"
      );
      if (breachError) {
        setAlert({
          type: "error",
          title: "Unsafe Password Detected",
          message: breachError.message,
        });
      }
    }
  };

  if (validating) {
    return <Loading />;
  }

  if (!tokenValid) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <ExclamationIcon />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Reset Link</h2>
          <p className="text-gray-600 mb-6">
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <Link
            to="/forgot-password"
            className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
          >
            Request new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Please enter your new password below"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {alert && <AlertBox alert={alert} />}

        <div>
          <FormInput
            id="password"
            type="password"
            label="New Password"
            value={formData.password}
            onChange={(e) => {
              handleChange("password")(e);
              // Clear breach alert when user types new password
              if (alert && alert.title === "Unsafe Password Detected") {
                setAlert(null);
              }
            }}
            error={errors.password}
            placeholder="••••••••"
            icon="lock"
            required
            showPasswordToggle
          />
          <PasswordStrengthIndicator password={formData.password} />
        </div>

        <FormInput
          id="confirmPassword"
          type="password"
          label="Confirm New Password"
          value={formData.confirmPassword}
          onChange={(e) => {
            handleChange("confirmPassword")(e);
            validateField("confirmPassword", e.target.value);
          }}
          error={errors.confirmPassword}
          placeholder="••••••••"
          icon="lock"
          required
          showPasswordToggle
        />

        <SubmitButton
          loading={loading}
          disabled={hasErrors || !formData.password || !formData.confirmPassword}
          loadingText="Resetting password..."
        >
          Reset password
        </SubmitButton>

        <div className="text-center">
          <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-500">
            Back to login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
