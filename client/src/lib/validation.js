export const validateName = (value) => {
  if (!value) return "";

  const trimmedValue = value.trim();

  if (trimmedValue.length < 3) {
    return "Name must be at least 3 characters long";
  }

  if (trimmedValue.length > 25) {
    return "Name must be at most 25 characters long";
  }

  if (!/^[a-zA-Z]/.test(trimmedValue)) {
    return "Name must start with a letter";
  }

  if (!/^[a-zA-Z][a-zA-Z0-9\s'-]*$/.test(trimmedValue)) {
    return "Name can only contain letters, numbers, spaces, hyphens, and apostrophes";
  }

  if (/\s{2,}/.test(trimmedValue)) {
    return "Name cannot contain consecutive spaces";
  }

  if (trimmedValue !== value.trim()) {
    return "Name cannot start or end with spaces";
  }

  return "";
};

export const validateEmail = (value) => {
  if (!value) return "";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value.toLowerCase().trim())) {
    return "Please enter a valid email address";
  }

  return "";
};

export const validatePassword = (value) => {
  if (!value) return "";

  if (value.length < 8) {
    return "Password must be at least 8 characters long";
  }

  if (value.length > 20) {
    return "Password must be at most 20 characters long";
  }

  if (!/[A-Z]/.test(value)) {
    return "Password must contain at least one uppercase letter";
  }

  if (!/[a-z]/.test(value)) {
    return "Password must contain at least one lowercase letter";
  }

  if (!/[0-9]/.test(value)) {
    return "Password must contain at least one number";
  }

  if (!/[^A-Za-z0-9]/.test(value)) {
    return "Password must contain at least one special character (!@#$%^&*)";
  }

  return "";
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return "";

  if (password !== confirmPassword) {
    return "Passwords do not match";
  }

  return "";
};
