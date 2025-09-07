import { Link } from "react-router-dom";
import AlertBox from "../components/AlertBox";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import SubmitButton from "../components/SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";

export default function Login() {
  const {
    formData,
    errors,
    loading,
    alert,
    handleChange,
    handleSubmit,
    hasErrors,
    navigate,
  } = useAuthForm({ email: "", password: "" });

  const onSubmit = async (e) => {
    e.preventDefault();

    await handleSubmit("login", {
      onSuccess: () => {
        localStorage.setItem("email", formData.email);
        navigate("/verifyotp");
      },
      defaultError: "Login failed",
    });
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your account">
      <form onSubmit={onSubmit} className="space-y-6">
        {alert && <AlertBox alert={alert} />}

        <FormInput
          id="email"
          type="email"
          label="Email"
          value={formData.email}
          onChange={handleChange("email")}
          error={errors.email}
          placeholder="john@example.com"
          icon="email"
          required
        />

        <FormInput
          id="password"
          type="password"
          label="Password"
          value={formData.password}
          onChange={handleChange("password")}
          error={errors.password}
          placeholder="••••••••"
          icon="lock"
          required
          showPasswordToggle
        />

        <div className="flex justify-end -mt-5">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <SubmitButton loading={loading} disabled={hasErrors} loadingText="Signing in...">
          Sign in
        </SubmitButton>

        <div className="text-center">
          <span className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-indigo-600 hover:text-indigo-500 hover:underline"
            >
              Sign up
            </Link>
          </span>
        </div>
      </form>
    </AuthLayout>
  );
}
