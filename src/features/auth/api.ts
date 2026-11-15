/**
 * Auth endpoints (AuthController.java + Spring Security's logout filter).
 * Each feature has one api.ts: plain async functions, no React. Easy to read, test and reuse.
 */
import { api, ApiError } from "@/lib/api/client";
import type { LoginRequest, PasswordChangeRequest, StaffUser } from "./types";

export const authApi = {
  login: (body: LoginRequest) => api.post<StaffUser>("/auth/login", body),

  /** The signed-in user, or `null` when there is no valid session (401). */
  me: async (signal?: AbortSignal): Promise<StaffUser | null> => {
    try {
      return await api.get<StaffUser>("/auth/me", undefined, signal);
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorized) return null;
      throw error;
    }
  },

  logout: () => api.post<void>("/auth/logout"),

  changePassword: (body: PasswordChangeRequest) => api.post<void>("/staff/me/password", body),
};
