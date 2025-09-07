import toast from "react-hot-toast";
import { MESSAGES } from "./messages";

export const showToast = {
  success: (message) => {
    // Map long messages to short ones
    const shortMessage = MESSAGES.SERVER_TO_TOAST[message] || message;
    toast.success(shortMessage, {
      duration: 3000,
    });
  },

  error: (error) => {
    let message = "Something went wrong";

    if (typeof error === "string") {
      message = MESSAGES.SERVER_TO_TOAST[error] || error;
    } else if (error.response?.data?.message) {
      const serverMessage = error.response.data.message;
      message = MESSAGES.SERVER_TO_TOAST[serverMessage] || serverMessage;
    }

    // Truncate if still too long
    if (message.length > 50) {
      message = message.substring(0, 47) + "...";
    }

    toast.error(message, {
      duration: 4000,
    });
  },

  warning: (message) => {
    const shortMessage = MESSAGES.SERVER_TO_TOAST[message] || message;
    toast(shortMessage, {
      icon: "⚠️",
      duration: 4000,
    });
  },
};
