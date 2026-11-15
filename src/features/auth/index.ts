/**
 * Public API of the auth feature. Other features and app/ import from "@/features/auth" only,
 * never from its internal files, so the feature can be refactored without breaking callers.
 */
export { AccountScreen } from "./screens/account-screen";
export { AuthGuard } from "./components/auth-guard";
export { Can } from "./components/can";
export { ChangePasswordForm } from "./components/change-password-form";
export { LoginForm } from "./components/login-form";
export { RequirePermission } from "./components/require-permission";
export { authKeys, useCurrentUser, useLogout, usePermission } from "./hooks";
export { hasPermission, PERMISSIONS, type Permission } from "./permissions";
export { ROLES, type Role, type StaffUser } from "./types";
