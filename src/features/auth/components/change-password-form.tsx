"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  FormField,
  Input,
  useToast,
} from "@/components/ui";
import { ApiError } from "@/lib/api/errors";
import { applyServerErrors } from "@/lib/forms/apply-server-errors";
import { useChangePassword } from "../hooks";
import { changePasswordSchema, type ChangePasswordValues } from "../schemas";

export function ChangePasswordForm() {
  const toast = useToast();
  const changePassword = useChangePassword();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(({ currentPassword, newPassword }) =>
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast.success("Password changed");
          form.reset();
          changePassword.reset();
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === "INVALID_CURRENT_PASSWORD") {
            form.setError("currentPassword", { message: error.message });
            return;
          }
          applyServerErrors(error, form.setError);
        },
      },
    ),
  );

  const showBanner = !(
    changePassword.error instanceof ApiError &&
    changePassword.error.code === "INVALID_CURRENT_PASSWORD"
  );

  return (
    <Card>
      <CardHeader
        title="Change password"
        description="Use at least 8 characters. You stay signed in after changing it."
      />
      <form onSubmit={onSubmit} noValidate>
        <CardBody className="grid max-w-md gap-4">
          {showBanner && <MutationError error={changePassword.error} />}
          <FormField label="Current password" error={errors.currentPassword?.message} required>
            <Input
              type="password"
              autoComplete="current-password"
              {...form.register("currentPassword")}
            />
          </FormField>
          <FormField label="New password" error={errors.newPassword?.message} required>
            <Input type="password" autoComplete="new-password" {...form.register("newPassword")} />
          </FormField>
          <FormField label="Confirm new password" error={errors.confirmPassword?.message} required>
            <Input
              type="password"
              autoComplete="new-password"
              {...form.register("confirmPassword")}
            />
          </FormField>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={changePassword.isPending}>
            Update password
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
