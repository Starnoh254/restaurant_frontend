"use client";

import { Badge, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { humanizeEnum } from "@/lib/utils/format";
import { ChangePasswordForm } from "../components/change-password-form";
import { useCurrentUser } from "../hooks";
import { accountHelp } from "../help";

export function AccountScreen() {
  const { data: user } = useCurrentUser();
  if (!user) return null; // AuthGuard guarantees a user; this satisfies TypeScript.

  return (
    <>
      <PageHeader help={accountHelp} title="My account" />
      <div className="grid gap-6">
        <Card>
          <CardHeader title="Profile" description="Ask a manager to change your name or roles." />
          <CardBody>
            <dl className="grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-fg-muted text-xs font-medium tracking-wide uppercase">Name</dt>
                <dd className="mt-1 text-sm">{user.fullName}</dd>
              </div>
              <div>
                <dt className="text-fg-muted text-xs font-medium tracking-wide uppercase">
                  Username
                </dt>
                <dd className="mt-1 text-sm">@{user.username}</dd>
              </div>
              <div>
                <dt className="text-fg-muted text-xs font-medium tracking-wide uppercase">Roles</dt>
                <dd className="mt-1 flex flex-wrap gap-1">
                  {user.roles.map((role) => (
                    <Badge key={role}>{humanizeEnum(role)}</Badge>
                  ))}
                </dd>
              </div>
            </dl>
          </CardBody>
        </Card>
        <ChangePasswordForm />
      </div>
    </>
  );
}
