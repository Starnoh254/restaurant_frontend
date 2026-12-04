"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Id } from "@/lib/api/types";

/**
 * Onboarding progress, stored in the browser per user.
 *
 * Why localStorage and not the backend? The backend has no endpoint for it, and this is
 * convenience state: losing it only means seeing the tour once more. Keyed by user id, so on a
 * shared kitchen tablet every person gets their own tour and checklist.
 */
export interface OnboardingState {
  /** Finished or skipped the tour at least once. Stops it from starting automatically. */
  tourSeen: boolean;
  /** Hid the "Getting started" card. */
  checklistDismissed: boolean;
  /** Ids of checklist tasks completed so far. */
  done: string[];
}

const EMPTY: OnboardingState = { tourSeen: false, checklistDismissed: false, done: [] };
const CHANGE_EVENT = "restaurant:onboarding";

export const storageKey = (userId: Id) => `restaurant.onboarding.v1.${userId}`;

/** Never throws: corrupt or missing data (or storage blocked by the browser) means "fresh". */
export function parseOnboardingState(raw: string | null): OnboardingState {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return EMPTY;
    const v = value as Partial<Record<keyof OnboardingState, unknown>>;
    return {
      tourSeen: v.tourSeen === true,
      checklistDismissed: v.checklistDismissed === true,
      done: Array.isArray(v.done)
        ? v.done.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return EMPTY;
  }
}

function readRaw(userId: Id): string | null {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}

export function updateOnboardingState(
  userId: Id,
  update: (state: OnboardingState) => OnboardingState,
): void {
  const next = update(parseOnboardingState(readRaw(userId)));
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(next));
  } catch {
    // Storage full or blocked (private mode): onboarding just won't remember. Not worth an error.
  }
  // The `storage` event only fires in *other* tabs; tell this tab's components ourselves.
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function markTaskDone(userId: Id, taskId: string): void {
  if (parseOnboardingState(readRaw(userId)).done.includes(taskId)) return;
  updateOnboardingState(userId, (s) => ({ ...s, done: [...s.done, taskId] }));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * The user's onboarding state, kept in sync across components and tabs. `null` until the page
 * has hydrated (the server can't read localStorage), so callers never flash the wrong UI.
 */
export function useOnboardingState(userId: Id | undefined): OnboardingState | null {
  // The snapshot is the raw string: strings compare by value, so React only re-renders on change.
  const raw = useSyncExternalStore(
    subscribe,
    () => (userId ? (readRaw(userId) ?? "") : null),
    () => null,
  );
  return useMemo(() => (raw === null ? null : parseOnboardingState(raw)), [raw]);
}
