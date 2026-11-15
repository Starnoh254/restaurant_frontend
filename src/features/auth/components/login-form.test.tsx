import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { authApi } from "../api";
import { LoginForm } from "./login-form";

// Next.js router hooks don't exist outside the framework; replace them with spies.
const replace = vi.fn();
let search = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => search,
}));

function renderWithProviders(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("LoginForm", () => {
  beforeEach(() => {
    replace.mockReset();
    search = new URLSearchParams();
  });

  it("validates required fields without calling the API", async () => {
    const login = vi.spyOn(authApi, "login");
    renderWithProviders(<LoginForm />);

    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Username is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toHaveAttribute("aria-invalid", "true");
    expect(login).not.toHaveBeenCalled();
  });

  it("signs in and returns to the requested page", async () => {
    search = new URLSearchParams("next=/inventory/stock");
    const login = vi.spyOn(authApi, "login").mockResolvedValue({
      id: "1",
      username: "jane",
      fullName: "Jane Doe",
      active: true,
      roles: ["MANAGER"],
    });
    renderWithProviders(<LoginForm />);

    await userEvent.type(screen.getByLabelText(/username/i), "jane");
    await userEvent.type(screen.getByLabelText(/password/i), "secret-password");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/inventory/stock"));
    expect(login).toHaveBeenCalledWith({ username: "jane", password: "secret-password" });
  });

  it("shows a generic message on 401 and clears the password", async () => {
    vi.spyOn(authApi, "login").mockRejectedValue(new ApiError(401, { title: "Unauthorized" }));
    renderWithProviders(<LoginForm />);

    await userEvent.type(screen.getByLabelText(/username/i), "jane");
    await userEvent.type(screen.getByLabelText(/password/i), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid username or password.")).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toHaveValue("");
    expect(replace).not.toHaveBeenCalled();
  });
});
