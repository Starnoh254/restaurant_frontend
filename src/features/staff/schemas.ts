import { z } from "zod";
import { ROLES } from "@/features/auth";

/** Limits copied from CreateStaffRequest.java and RoleAssignmentRequest.java. */
const roles = z.array(z.enum(ROLES)).min(1, "Choose at least one role").max(5);

export const createStaffSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(64, "At most 64 characters")
    .regex(/^[A-Za-z0-9._-]+$/, "Only letters, digits, '.', '_' and '-'"),
  fullName: z.string().trim().min(2, "At least 2 characters").max(150, "At most 150 characters"),
  password: z.string().min(8, "At least 8 characters").max(72, "At most 72 characters"),
  roles,
});
export type CreateStaffValues = z.infer<typeof createStaffSchema>;

export const rolesSchema = z.object({ roles });
export type RolesValues = z.infer<typeof rolesSchema>;
