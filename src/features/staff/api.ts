/** Staff administration endpoints (StaffController.java). */
import { api } from "@/lib/api/client";
import type { Id, Page, PageRequest } from "@/lib/api/types";
import type { StaffUser } from "@/features/auth";

export interface CreateStaffRequest {
  username: string;
  fullName: string;
  password: string;
  roles: string[];
}

const enc = encodeURIComponent;

export const staffApi = {
  list: (params: PageRequest, signal?: AbortSignal) =>
    api.get<Page<StaffUser>>("/staff", { ...params }, signal),
  create: (body: CreateStaffRequest) => api.post<StaffUser>("/staff", body),
  updateRoles: (id: Id, roles: string[]) =>
    api.patch<StaffUser>(`/staff/${enc(id)}/roles`, { roles }),
  updateStatus: (id: Id, active: boolean) =>
    api.patch<StaffUser>(`/staff/${enc(id)}/status`, { active }),
};
