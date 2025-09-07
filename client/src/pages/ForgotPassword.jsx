import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormInput from "../components/FormInput";
import { MailIcon } from "../components/Icons";
import SubmitButton from "../components/SubmitButton";
import { useAuthForm } from "../hooks/useAuthForm";

export default function ForgotPassword() {
  const [emailSent, setEmailSent] = useState(false);
  const { formData, errors, loading, handleChange, handleSubmit, hasErrors } =
    useAuthForm({ email: "" });

  const onSubmit = async (e) => {
    e.preventDefault();

    await handleSubmit("forgot-password", {
      onSuccess: () => setEmailSent(true),
      defaultError: "Something went wrong",
    });
  };

  if (emailSent) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <MailIcon />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h2>
          <p className="text-gray-600 mb-6">
            If an account exists with <strong>{formData.email}</strong>, we've sent a
            password reset link.
          </p>
          <p className="text-sm text-gray-500 mb-4">
            The link will expire in 15 minutes. Please check your spam folder if you don't
            see the email.
          </p>
          <Link
            to="/login"
            className="inline-block text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Back to login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="No worries! Enter your email and we'll send you reset instructions."
    >
      <form onSubmit={onSubmit} className="space-y-6">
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

        <SubmitButton
          loading={loading}
          disabled={hasErrors || !formData.email}
          loadingText="Sending email..."
        >
          Send reset link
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
