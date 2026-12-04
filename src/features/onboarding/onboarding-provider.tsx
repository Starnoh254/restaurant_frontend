"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Tour } from "@/components/ui";
import { useCurrentUser } from "@/features/auth";
import {
  markTaskDone,
  updateOnboardingState,
  useOnboardingState,
  type OnboardingState,
} from "./storage";
import { PERSONAL_TASKS, sameKey } from "./tasks";
import { buildTourSteps } from "./tour-steps";

/** The tour points at dashboard widgets, so it always runs there. */
const TOUR_PAGE = "/dashboard";

interface OnboardingContextValue {
  /** `null` until hydrated (see useOnboardingState). */
  state: OnboardingState | null;
  /** Starts the tour, going to the dashboard first if needed. */
  startTour: () => void;
  dismissChecklist: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboarding(): OnboardingContextValue {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error("useOnboarding must be used inside <OnboardingProvider>");
  return value;
}

/**
 * Mounted once around the signed-in app (app/(app)/layout.tsx). It:
 * - starts the welcome tour automatically on a user's first visit to the dashboard;
 * - lets anything start it again (the "Show me around" menu entry, the checklist);
 * - ticks "Getting started" tasks off when the user opens a page or changes their password,
 *   without the screens involved knowing onboarding exists.
 */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { data: user } = useCurrentUser();
  const userId = user?.id;
  const state = useOnboardingState(userId);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  // "requested" = someone asked for the tour; it opens once we're on the tour page.
  const [requested, setRequested] = useState(false);
  const autoStart = state !== null && !state.tourSeen;
  const tourOpen = pathname === TOUR_PAGE && (requested || autoStart);

  const steps = useMemo(() => (user ? buildTourSteps(user) : []), [user]);

  const startTour = useCallback(() => {
    setRequested(true);
    if (pathname !== TOUR_PAGE) router.push(TOUR_PAGE);
  }, [pathname, router]);

  // Finished or skipped, it counts as seen: never force the tour on someone who said no.
  const closeTour = useCallback(() => {
    setRequested(false);
    if (!userId) return;
    updateOnboardingState(userId, (s) => ({
      ...s,
      tourSeen: true,
      done: s.done.includes("tour") ? s.done : [...s.done, "tour"],
    }));
  }, [userId]);

  const dismissChecklist = useCallback(() => {
    if (userId) updateOnboardingState(userId, (s) => ({ ...s, checklistDismissed: true }));
  }, [userId]);

  // Tick off "open this page" tasks.
  useEffect(() => {
    if (!userId) return;
    for (const task of PERSONAL_TASKS) {
      if (task.completion.kind === "visit" && pathname.startsWith(task.completion.path)) {
        markTaskDone(userId, task.id);
      }
    }
  }, [pathname, userId]);

  // Tick off "do this" tasks by watching TanStack Query's mutation cache for successes.
  useEffect(() => {
    if (!userId) return;
    return queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== "updated" || event.mutation.state.status !== "success") return;
      for (const task of PERSONAL_TASKS) {
        if (
          task.completion.kind === "mutation" &&
          sameKey(event.mutation.options.mutationKey, task.completion.mutationKey)
        ) {
          markTaskDone(userId, task.id);
        }
      }
    });
  }, [queryClient, userId]);

  const value = useMemo(
    () => ({ state, startTour, dismissChecklist }),
    [state, startTour, dismissChecklist],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      <Tour steps={steps} open={tourOpen && steps.length > 0} onClose={closeTour} />
    </OnboardingContext.Provider>
  );
}
