"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/features/auth";
import type { Id, PageRequest } from "@/lib/api/types";
import { staffApi, type CreateStaffRequest } from "./api";

export const staffKeys = {
  all: ["staff"] as const,
  list: (params: PageRequest) => [...staffKeys.all, "list", params] as const,
};

export function useStaffList(params: PageRequest, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: staffKeys.list(params),
    queryFn: ({ signal }) => staffApi.list(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

/** Staff changes refresh the list, and "me" too in case you edited your own roles. */
function useStaffChanged() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: staffKeys.all });
    void queryClient.invalidateQueries({ queryKey: authKeys.me });
  };
}

export function useCreateStaff() {
  const onChanged = useStaffChanged();
  return useMutation({
    mutationFn: (body: CreateStaffRequest) => staffApi.create(body),
    onSuccess: onChanged,
  });
}

export function useUpdateRoles() {
  const onChanged = useStaffChanged();
  return useMutation({
    mutationFn: ({ id, roles }: { id: Id; roles: string[] }) => staffApi.updateRoles(id, roles),
    onSuccess: onChanged,
  });
}

export function useUpdateStaffStatus() {
  const onChanged = useStaffChanged();
  return useMutation({
    mutationFn: ({ id, active }: { id: Id; active: boolean }) => staffApi.updateStatus(id, active),
    onSuccess: onChanged,
  });
}
