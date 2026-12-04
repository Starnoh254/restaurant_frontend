/**
 * Public API of the onboarding feature: the welcome tour, the "Getting started" checklist and the
 * "Show me around" entry. Depends on auth only, so any feature or layout may use it.
 */
export { GettingStartedCard, type ChecklistItem } from "./getting-started-card";
export { OnboardingProvider, useOnboarding } from "./onboarding-provider";
export { canSetUpSystem } from "./tasks";
export { TOUR_TARGETS } from "./tour-steps";
