"use client";

import type { ReactNode } from "react";
import { usePermission } from "../hooks";
import type { Permission } from "../permissions";

/**
 * Renders children only if the current user has `permission`.
 *
 * @example
 * <Can permission="catalogue:edit"><ButtonLink href="/catalogue/items/new">New item</ButtonLink></Can>
 */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? <>{children}</> : <>{fallback}</>;
}
