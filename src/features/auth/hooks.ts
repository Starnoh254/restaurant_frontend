"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./api";
import { hasPermission, type Permission } from "./permissions";
import type { LoginRequest, PasswordChangeRequest } from "./types";

/** Query keys for this feature. One factory per feature keeps cache keys consistent. */
export const authKeys = {
  me: ["auth", "me"] as const,
  /** Mutation key, so other features can react to a password change (onboarding ticks it off). */
  changePassword: ["auth", "change-password"] as const,
};

/**
 * The signed-in user. `data` is `null` when logged out, `undefined` while loading.
 * Cached for 5 minutes; every component calling this shares the one request.
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => authApi.me(signal),
    staleTime: 5 * 60_000,
  });
}

/** `true` if the current user may do `permission`. UI hint only; the backend decides. */
export function usePermission(permission: Permission): boolean {
  const { data: user } = useCurrentUser();
  return hasPermission(user, permission);
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginRequest) => authApi.login(body),
    onSuccess: (user) => {
      // Drop anything cached from a previous session, then seed "me" so the app renders instantly.
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logout(),
    // Even if the request fails (e.g. session already expired) the user wants to be logged out.
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, null);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationKey: authKeys.changePassword,
    mutationFn: (body: PasswordChangeRequest) => authApi.changePassword(body),
  });
}
