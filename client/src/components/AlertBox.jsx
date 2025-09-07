import { Link } from "react-router-dom";
import { ExclamationIcon } from "./Icons";

export default function AlertBox({ alert }) {
  if (!alert) return null;

  const bgColor = alert.type === "error" ? "bg-red-50" : "bg-yellow-50";
  const borderColor = alert.type === "error" ? "border-red-200" : "border-yellow-200";
  const iconColor = alert.type === "error" ? "text-red-400" : "text-yellow-400";
  const textColor = alert.type === "error" ? "text-red-800" : "text-yellow-800";
  const subtextColor = alert.type === "error" ? "text-red-700" : "text-yellow-700";

  return (
    <div className={`p-4 rounded-md ${bgColor} border ${borderColor}`}>
      <div className="flex">
        <ExclamationIcon className={`h-5 w-5 ${iconColor} flex-shrink-0`} />
        <div className="ml-3">
          {alert.title && (
            <h3 className={`text-sm font-medium ${textColor}`}>{alert.title}</h3>
          )}
          <div className={`text-sm ${subtextColor}`}>
            <p>{alert.message}</p>
            {alert.minutesRemaining && (
              <p className="mt-1">
                Time remaining: <strong>{alert.minutesRemaining} minutes</strong>
              </p>
            )}
            {alert.showResetLink && (
              <Link
                to="/forgot-password"
                className="mt-2 inline-block text-sm font-medium text-red-600 hover:text-red-500"
              >
                Reset your password →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
