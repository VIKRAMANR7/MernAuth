import { useState } from "react";
import { EmailIcon, EyeIcon, EyeOffIcon, LockIcon, UserIcon } from "./Icons";

const iconMap = {
  email: EmailIcon,
  lock: LockIcon,
  user: UserIcon,
};

export default function FormInput({
  id,
  type = "text",
  label,
  value,
  onChange,
  error,
  placeholder,
  icon,
  required = false,
  showPasswordToggle = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const Icon = iconMap[icon];
  const inputType = showPasswordToggle && showPassword ? "text" : type;

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-1 ${
          error ? "text-red-700" : "text-gray-700"
        }`}
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className={`h-5 w-5 ${error ? "text-red-400" : "text-gray-400"}`} />
          </div>
        )}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className={`block w-full ${Icon ? "pl-10" : "pl-3"} ${
            showPasswordToggle ? "pr-10" : "pr-3"
          } py-2 border rounded-md focus:outline-none focus:ring-1 sm:text-sm ${
            error
              ? "border-red-300 focus:ring-red-500 focus:border-red-500"
              : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
          }`}
          {...props}
        />
        {showPasswordToggle && type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {showPassword ? (
              <EyeOffIcon className="h-5 w-5 text-gray-400" />
            ) : (
              <EyeIcon className="h-5 w-5 text-gray-400" />
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
