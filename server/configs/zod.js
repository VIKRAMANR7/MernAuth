import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters long" })
  .max(20, { message: "Password must be at most 20 characters long" })
  .regex(/[A-Z]/, {
    message: "Password must contain at least one uppercase letter",
  })
  .regex(/[a-z]/, {
    message: "Password must contain at least one lowercase letter",
  })
  .regex(/[0-9]/, {
    message: "Password must contain at least one number",
  })
  .regex(/[^A-Za-z0-9]/, {
    message: "Password must contain at least one special character (!@#$%^&*)",
  });

const emailSchema = z
  .email({ message: "Please enter a valid email address" })
  .toLowerCase()
  .transform((val) => val.trim());

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long" })
    .max(25, { message: "Name must be at most 25 characters long" })
    .transform((val) => val.trim()) // Remove whitespace
    .refine((val) => val.length > 0, {
      message: "Name cannot be empty or just spaces",
    })
    .refine((val) => /^[a-zA-Z]/.test(val), {
      message: "Name must start with a letter",
    })
    .refine((val) => /^[a-zA-Z][a-zA-Z0-9\s'-]*$/.test(val), {
      message: "Name can only contain letters, numbers, spaces, hyphens, and apostrophes",
    })
    .refine((val) => !/\s{2,}/.test(val), {
      message: "Name cannot contain consecutive spaces",
    })
    .refine((val) => !val.endsWith(" "), {
      message: "Name cannot end with spaces",
    }),

  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: "Password is required" }),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const otpSchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .length(6, { message: "OTP must be exactly 6 digits" })
    .regex(/^[0-9]+$/, { message: "OTP must contain only numbers" }),
});
