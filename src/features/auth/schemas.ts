import { z } from "zod";

/**
 * Client-side validation mirrors the backend's Bean Validation limits (LoginRequest.java,
 * PasswordChangeRequest.java) so users get instant feedback. The backend still validates.
 *
 * Note: login deliberately checks only "required", not the password policy, same as the backend:
 * telling a guesser "min 8 characters" at login would leak the policy.
 */
export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(64, "At most 64 characters"),
  password: z.string().min(1, "Password is required").max(128, "At most 128 characters"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(128),
    newPassword: z.string().min(8, "At least 8 characters").max(72, "At most 72 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from the current one",
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
