"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Alert, Button, FormField, Input } from "@/components/ui";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { applyServerErrors } from "@/lib/forms/apply-server-errors";
import { useLogin } from "../hooks";
import { safeNextPath } from "../redirect";
import { loginSchema, type LoginValues } from "../schemas";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: () => router.replace(safeNextPath(searchParams.get("next"))),
      onError: (error) => {
        applyServerErrors(error, form.setError);
        // Clear only the password after a failure, like most sign-in pages.
        form.resetField("password");
        form.setFocus("password");
      },
    }),
  );

  const failure = login.error;
  const failureText =
    failure instanceof ApiError && failure.isUnauthorized
      ? "Invalid username or password."
      : failure && errorMessage(failure);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {failureText && (
        <Alert tone="danger" title="Sign in failed">
          {failureText}
        </Alert>
      )}

      <FormField label="Username" error={errors.username?.message} required>
        <Input
          autoComplete="username"
          autoFocus
          autoCapitalize="none"
          spellCheck={false}
          {...form.register("username")}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message} required>
        <Input type="password" autoComplete="current-password" {...form.register("password")} />
      </FormField>

      <Button type="submit" size="lg" loading={login.isPending} className="mt-2 w-full">
        Sign in
      </Button>
    </form>
  );
}
