import { useState } from "react";
import { Link } from "react-router-dom";
import AlertBox from "../components/AlertBox";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import PasswordStrengthIndicator from "../components/PasswordStrengthIndicator";
import SubmitButton from "../components/SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";

export default function Register() {
  const { formData, errors, loading, handleChange, handleSubmit, hasErrors } =
    useAuthForm({ name: "", email: "", password: "" });
  const [alert, setAlert] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    const result = await handleSubmit("register", {
      clearOnSuccess: true,
      defaultError: "Registration failed",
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

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join our platform and start your journey"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {alert && <AlertBox alert={alert} />}

        <FormInput
          id="name"
          type="text"
          label="Full Name"
          value={formData.name}
          onChange={handleChange("name")}
          error={errors.name}
          placeholder="John Doe"
          icon="user"
          required
        />

        <FormInput
          id="email"
          type="email"
          label="Email Address"
          value={formData.email}
          onChange={handleChange("email")}
          error={errors.email}
          placeholder="john@example.com"
          icon="email"
          required
        />

        <div>
          <FormInput
            id="password"
            type="password"
            label="Password"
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

        <SubmitButton
          loading={loading}
          disabled={hasErrors}
          loadingText="Creating account..."
        >
          Register
        </SubmitButton>

        <div className="text-center">
          <span className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Login here
            </Link>
          </span>
        </div>
      </form>
    </AuthLayout>
  );
}
