import { QueryClient, QueryClientProvider, useMutation } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authKeys, type StaffUser } from "@/features/auth";
import { GettingStartedCard } from "./getting-started-card";
import { OnboardingProvider } from "./onboarding-provider";
import { parseOnboardingState, storageKey, updateOnboardingState } from "./storage";
import { personalTasksFor } from "./tasks";
import { buildTourSteps } from "./tour-steps";

let pathname = "/dashboard";
const push = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push, replace: vi.fn(), back: vi.fn() }),
}));

const user = (roles: string[], id = "u1"): StaffUser => ({
  id,
  username: "jane",
  fullName: "Jane Doe",
  active: true,
  roles,
});

const stored = (userId = "u1") =>
  parseOnboardingState(window.localStorage.getItem(storageKey(userId)));

function renderOnboarding(me: StaffUser, ui: ReactNode = <GettingStartedCard />) {
  const client = new QueryClient();
  client.setQueryData(authKeys.me, me);
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>
        <OnboardingProvider>{ui}</OnboardingProvider>
      </QueryClientProvider>,
    ),
  };
}

beforeEach(() => {
  pathname = "/dashboard";
  push.mockReset();
});
afterEach(() => window.localStorage.clear());

describe("tour content", () => {
  it("only tells people about what their role allows", () => {
    const text = (u: StaffUser) =>
      buildTourSteps(u)
        .map((s) => {
          const { container } = render(<>{s.body}</>);
          const t = container.textContent;
          container.remove();
          return t;
        })
        .join(" ");

    const cashier = text(user(["CASHIER"]));
    expect(cashier).toContain("can look things up but not change stock");
    expect(cashier).toContain("Tell a manager");
    expect(cashier).not.toContain("press Reverse");

    const manager = text(user(["MANAGER"]));
    expect(manager).toContain(
      "send stock from the store to the kitchen, record waste and correct stock levels",
    );
    expect(manager).toContain("press Reverse");
  });

  it("points sidebar steps at the ☰ button when the sidebar is hidden", () => {
    const nav = buildTourSteps(user(["KITCHEN"])).find((s) => s.id === "nav");
    expect(nav?.target).toEqual(['[data-tour="nav"]', '[data-tour="menu-button"]']);
  });
});

describe("checklist tasks", () => {
  it("are filtered by role", () => {
    const ids = (roles: string[]) => personalTasksFor(user(roles)).map((t) => t.id);
    expect(ids(["CASHIER"])).not.toContain("visit-waste");
    expect(ids(["KITCHEN"])).toContain("visit-waste");
    expect(ids(["KITCHEN"])).not.toContain("visit-transfer");
    expect(ids(["STORE_OPERATOR"])).toContain("visit-transfer");
  });
});

describe("storage", () => {
  it("treats corrupt data as a fresh start", () => {
    expect(parseOnboardingState("{not json")).toEqual({
      tourSeen: false,
      checklistDismissed: false,
      done: [],
    });
    expect(parseOnboardingState('{"tourSeen":"yes","done":[1,"tour"]}')).toEqual({
      tourSeen: false,
      checklistDismissed: false,
      done: ["tour"],
    });
  });

  it("keeps each user's progress separate (shared tablets)", () => {
    updateOnboardingState("u1", (s) => ({ ...s, tourSeen: true }));
    expect(stored("u1").tourSeen).toBe(true);
    expect(stored("u2").tourSeen).toBe(false);
  });
});

describe("OnboardingProvider", () => {
  it("starts the tour on a first visit to the dashboard and remembers it was seen", async () => {
    renderOnboarding(user(["KITCHEN"]));

    expect(await screen.findByRole("dialog", { name: "Welcome, Jane!" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Skip tour" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(stored().tourSeen).toBe(true);
    expect(stored().done).toContain("tour");
  });

  it("only starts the tour automatically on the dashboard", () => {
    pathname = "/inventory/stock";
    renderOnboarding(user(["KITCHEN"]));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ticks off a task when its page is opened", () => {
    pathname = "/inventory/waste";
    renderOnboarding(user(["KITCHEN"]));
    expect(stored().done).toContain("visit-waste");
  });

  it("ticks off the password task when the password change succeeds", async () => {
    updateOnboardingState("u1", (s) => ({ ...s, tourSeen: true }));

    function ChangePassword() {
      const mutation = useMutation({
        mutationKey: authKeys.changePassword,
        mutationFn: async () => undefined,
      });
      return <button onClick={() => mutation.mutate()}>Change</button>;
    }
    renderOnboarding(user(["KITCHEN"]), <ChangePassword />);

    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    await vi.waitFor(() => expect(stored().done).toContain("change-password"));
  });

  it("shows progress and can be hidden for good", async () => {
    updateOnboardingState("u1", (s) => ({ ...s, tourSeen: true, done: ["tour"] }));
    renderOnboarding(
      user(["CASHIER"]),
      <GettingStartedCard
        setupItems={[{ id: "setup-x", title: "Set it up", description: "", done: true }]}
      />,
    );

    // Cashier: tour, password, stock, movements (4) + 1 setup item; 2 done.
    expect(screen.getByText(/2 of 5 done/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(screen.getByText("Set up the system")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Hide" }));
    expect(screen.queryByText("Getting started")).not.toBeInTheDocument();
    expect(stored().checklistDismissed).toBe(true);
  });

  it("starts the tour from the checklist, going to the dashboard first", async () => {
    updateOnboardingState("u1", (s) => ({ ...s, tourSeen: true }));
    pathname = "/inventory/stock";
    renderOnboarding(user(["CASHIER"]));

    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(push).toHaveBeenCalledWith("/dashboard");
  });
});
