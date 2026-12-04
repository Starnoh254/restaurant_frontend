"use client";

import { CheckCircle2, Circle, PartyPopper, X } from "lucide-react";
import { Button, ButtonLink, Card, CardHeader } from "@/components/ui";
import { useCurrentUser } from "@/features/auth";
import { useOnboarding } from "./onboarding-provider";
import { personalTasksFor } from "./tasks";

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  done: boolean;
  href?: string;
}

interface ChecklistGroup {
  title: string;
  items: (ChecklistItem & { onStart?: () => void })[];
}

/**
 * The "Getting started" checklist on the dashboard. Tasks tick themselves off (see
 * onboarding-provider.tsx); the person never has to remember to tick a box.
 *
 * `setupItems` are the "Set up the system" steps for managers and admins. They're worked out from
 * real data by the dashboard, which is allowed to read other features; onboarding isn't.
 */
export function GettingStartedCard({ setupItems = [] }: { setupItems?: ChecklistItem[] }) {
  const { data: user } = useCurrentUser();
  const { state, startTour, dismissChecklist } = useOnboarding();

  // Not hydrated yet, or hidden by the user.
  if (!user || !state || state.checklistDismissed) return null;

  const personal = personalTasksFor(user).map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    href: task.href,
    done: state.done.includes(task.id),
    onStart: task.completion.kind === "tour" ? startTour : undefined,
  }));

  const groups: ChecklistGroup[] = [
    ...(setupItems.length > 0 ? [{ title: "Set up the system", items: setupItems }] : []),
    { title: setupItems.length > 0 ? "Get to know the app" : "", items: personal },
  ];
  const all = groups.flatMap((g) => g.items);
  const doneCount = all.filter((item) => item.done).length;
  const allDone = doneCount === all.length;

  return (
    <Card aria-labelledby="getting-started-title">
      <CardHeader
        title={<span id="getting-started-title">Getting started</span>}
        description={
          allDone
            ? "You've done everything on the list."
            : `${doneCount} of ${all.length} done. These tick themselves off as you go.`
        }
        actions={
          <Button
            variant="ghost"
            size="sm"
            icon={<X aria-hidden className="h-4 w-4" />}
            onClick={dismissChecklist}
          >
            Hide
          </Button>
        }
      />
      <div
        role="progressbar"
        aria-label="Getting started progress"
        aria-valuemin={0}
        aria-valuemax={all.length}
        aria-valuenow={doneCount}
        className="bg-surface-muted h-1"
      >
        <div
          className="bg-success h-full motion-safe:transition-all"
          style={{ width: `${(doneCount / all.length) * 100}%` }}
        />
      </div>

      {allDone ? (
        <div className="flex items-center gap-3 px-5 py-4 text-sm">
          <PartyPopper aria-hidden className="text-primary h-5 w-5 shrink-0" />
          <p className="text-fg-muted">
            You know your way around. You can replay the tour any time from{" "}
            <strong className="text-fg">Show me around</strong> in the menu under your name.
          </p>
        </div>
      ) : (
        <div className="grid gap-1 py-2">
          {groups.map((group) => (
            <div key={group.title || "tasks"}>
              {group.title && (
                <h3 className="text-fg-muted px-5 pt-3 pb-1 text-xs font-semibold tracking-wide uppercase">
                  {group.title}
                </h3>
              )}
              <ul className="grid lg:grid-cols-2">
                {group.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-5 py-2.5">
                    {item.done ? (
                      <CheckCircle2 aria-hidden className="text-success h-5 w-5 shrink-0" />
                    ) : (
                      <Circle aria-hidden className="text-border-strong h-5 w-5 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={
                          item.done ? "text-fg-muted text-sm" : "text-fg text-sm font-medium"
                        }
                      >
                        {item.title}
                        <span className="sr-only">{item.done ? " (done)" : " (to do)"}</span>
                      </p>
                      {!item.done && <p className="text-fg-muted text-xs">{item.description}</p>}
                    </div>
                    {!item.done &&
                      (item.onStart ? (
                        <Button variant="secondary" size="sm" onClick={item.onStart}>
                          Start
                        </Button>
                      ) : item.href ? (
                        <ButtonLink variant="secondary" size="sm" href={item.href}>
                          Open
                        </ButtonLink>
                      ) : null)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
