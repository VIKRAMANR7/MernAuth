import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { showToast } from "../lib/toastHandler";
import { validateEmail, validateName, validatePassword } from "../lib/validation";
import { server } from "../main";

export const useAuthForm = (initialState = {}) => {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  // Generic field validation
  const validateField = (name, value) => {
    if (!value) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
      return "";
    }

    let error = "";
    switch (name) {
      case "email":
        error = validateEmail(value);
        break;
      case "name":
        error = validateName(value);
        break;
      case "password":
        error = validatePassword(value);
        break;
      case "confirmPassword":
        error = formData.password !== value ? "Passwords do not match" : "";
        break;
      default:
        error = "";
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  // Handle input changes
  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setAlert(null); // Clear alerts on new input
    validateField(field, value);
  };

  // Generic submit handler
  const handleSubmit = async (endpoint, options = {}) => {
    setLoading(true);
    setAlert(null);

    try {
      const { data } = await axios.post(`${server}/api/v1/${endpoint}`, formData, {
        withCredentials: options.withCredentials || false,
      });

      showToast.success(data.message);

      // Handle success callbacks
      if (options.onSuccess) {
        await options.onSuccess(data);
      }

      // Clear form if specified
      if (options.clearOnSuccess) {
        setFormData(initialState);
        setErrors({});
      }

      return { success: true, data };
    } catch (error) {
      const errorData = error.response?.data;

      // Handle specific error types
      if (errorData?.errorType === "ACCOUNT_LOCKED") {
        showToast.error("Account locked!");
        setAlert({
          type: "error",
          title: "Account Locked",
          message: "Too many failed login attempts.",
          minutesRemaining: errorData.lockoutMinutesRemaining,
          showResetLink: true,
        });
      } else if (errorData?.warning) {
        showToast.error(errorData.message || "Invalid credentials");
        setAlert({
          type: "warning",
          message: errorData.warning,
        });
      } else if (errorData?.errors) {
        // Map server errors to form fields
        const serverErrors = {};
        errorData.errors.forEach((err) => {
          if (err.field) {
            serverErrors[err.field] = err.message;
          }
        });
        setErrors((prev) => ({ ...prev, ...serverErrors }));
        showToast.error(errorData.errors[0].message);
      } else {
        showToast.error(
          errorData?.message || options.defaultError || "Something went wrong"
        );
      }

      // Handle error callbacks
      if (options.onError) {
        await options.onError(error);
      }

      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const hasErrors = Object.values(errors).some((error) => error !== "");

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    loading,
    alert,
    setAlert,
    handleChange,
    handleSubmit,
    validateField,
    hasErrors,
    navigate,
  };
};
