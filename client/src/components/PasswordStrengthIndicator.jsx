export default function PasswordStrengthIndicator({ password }) {
  if (!password) return null;

  const passwordValidation = {
    minLength: password.length >= 8,
    maxLength: password.length <= 20,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const getPasswordStrength = () => {
    const validCount = Object.values(passwordValidation).filter(Boolean).length;
    if (validCount < 2) return "Very Weak";
    if (validCount < 4) return "Weak";
    if (validCount < 5) return "Good";
    return "Strong";
  };

  const getStrengthColor = () => {
    const strength = getPasswordStrength();
    if (strength === "Very Weak") return "bg-red-500";
    if (strength === "Weak") return "bg-orange-500";
    if (strength === "Good") return "bg-yellow-500";
    return "bg-green-500";
  };

  const getStrengthTextColor = () => {
    const strength = getPasswordStrength();
    if (strength === "Very Weak") return "text-red-600";
    if (strength === "Weak") return "text-orange-600";
    if (strength === "Good") return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-600">Password strength</span>
        <span className={`text-xs font-medium ${getStrengthTextColor()}`}>
          {getPasswordStrength()}
        </span>
      </div>
      <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${getStrengthColor()}`}
          style={{
            width: `${
              (Object.values(passwordValidation).filter(Boolean).length / 6) * 100
            }%`,
          }}
        />
      </div>
    </div>
  );
}
