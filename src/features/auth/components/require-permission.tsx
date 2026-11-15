"use client";

import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { usePermission } from "../hooks";
import type { Permission } from "../permissions";

/**
 * Page-level version of <Can>: shows a friendly "no access" screen instead of a page whose
 * every request would fail with 403. Used by screens such as Staff or Adjust stock.
 */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  if (usePermission(permission)) return <>{children}</>;
  return (
    <Card>
      <EmptyState
        icon={ShieldAlert}
        title="You don't have access to this page"
        description="Ask a manager or administrator if you need this permission."
        action={
          <ButtonLink href="/dashboard" variant="secondary">
            Back to dashboard
          </ButtonLink>
        }
      />
    </Card>
  );
}
