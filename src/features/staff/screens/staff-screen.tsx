"use client";

import { Shield, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/data";
import {
  Button,
  Card,
  CellSubtext,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusBadge,
  useToast,
} from "@/components/ui";
import { Can, RequirePermission, useCurrentUser, type StaffUser } from "@/features/auth";
import { readPage, useUrlState } from "@/hooks/use-url-state";
import { initials } from "@/lib/utils/format";
import { CreateStaffDialog } from "../components/create-staff-dialog";
import { EditRolesDialog } from "../components/edit-roles-dialog";
import { RoleBadges } from "../components/role-fields";
import { useStaffList, useUpdateStaffStatus } from "../hooks";
import { staffHelp } from "../help";

export function StaffScreen() {
  const [params, setParams] = useUrlState();
  const page = readPage(params);
  const staff = useStaffList({ page, size: 20, sort: "fullName,asc" });
  const { data: me } = useCurrentUser();
  const updateStatus = useUpdateStaffStatus();
  const toast = useToast();

  const [creating, setCreating] = useState(false);
  const [editingRoles, setEditingRoles] = useState<StaffUser | null>(null);
  const [togglingStatus, setTogglingStatus] = useState<StaffUser | null>(null);

  const columns: Column<StaffUser>[] = [
    {
      key: "name",
      header: "Name",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <span className="bg-surface-muted flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {initials(user.fullName)}
          </span>
          <div>
            <p className="font-medium">
              {user.fullName}
              {user.id === me?.id && (
                <span className="text-fg-muted ml-2 text-xs font-normal">(you)</span>
              )}
            </p>
            <CellSubtext>@{user.username}</CellSubtext>
          </div>
        </div>
      ),
    },
    { key: "roles", header: "Roles", cell: (user) => <RoleBadges roles={user.roles} /> },
    { key: "status", header: "Status", cell: (user) => <StatusBadge active={user.active} /> },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (user) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Shield aria-hidden className="h-4 w-4" />}
            onClick={() => setEditingRoles(user)}
          >
            Roles
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={user.id === me?.id}
            onClick={() => setTogglingStatus(user)}
          >
            {user.active ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        help={staffHelp}
        title="Staff"
        description="Who can sign in and what each person may do."
        actions={
          <Can permission="staff:manage">
            <Button
              icon={<UserPlus aria-hidden className="h-4 w-4" />}
              onClick={() => setCreating(true)}
            >
              Add staff member
            </Button>
          </Can>
        }
      />
      <RequirePermission permission="staff:manage">
        <Card>
          <DataTable
            caption="Staff"
            columns={columns}
            rows={staff.data?.content}
            rowKey={(user) => user.id}
            isLoading={staff.isPending}
            error={staff.error}
            onRetry={() => staff.refetch()}
            page={staff.data?.page}
            onPageChange={(next) => setParams({ page: next || null })}
            empty={<EmptyState icon={Users} title="No staff yet" />}
          />
        </Card>
      </RequirePermission>

      <CreateStaffDialog open={creating} onClose={() => setCreating(false)} />
      {editingRoles && (
        <EditRolesDialog user={editingRoles} onClose={() => setEditingRoles(null)} />
      )}
      <ConfirmDialog
        open={togglingStatus !== null}
        onClose={() => setTogglingStatus(null)}
        destructive={togglingStatus?.active}
        loading={updateStatus.isPending}
        title={
          togglingStatus?.active
            ? `Deactivate ${togglingStatus.fullName}?`
            : `Activate ${togglingStatus?.fullName}?`
        }
        description={
          togglingStatus?.active
            ? "They will no longer be able to sign in. Their history is kept."
            : "They will be able to sign in again with their existing password."
        }
        confirmLabel={togglingStatus?.active ? "Deactivate" : "Activate"}
        onConfirm={() =>
          togglingStatus &&
          updateStatus.mutate(
            { id: togglingStatus.id, active: !togglingStatus.active },
            {
              onSuccess: (user) =>
                toast.success(
                  user.active ? `${user.fullName} activated` : `${user.fullName} deactivated`,
                ),
              onError: (error) => toast.error("Couldn't change status", error.message),
              onSettled: () => setTogglingStatus(null),
            },
          )
        }
      />
    </>
  );
}
