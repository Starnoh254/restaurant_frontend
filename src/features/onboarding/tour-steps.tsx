import type { TourStep } from "@/components/ui";
import { hasPermission, type StaffUser } from "@/features/auth";
import { humanizeEnum } from "@/lib/utils/format";
import { canSetUpSystem } from "./tasks";

/**
 * What the elements the tour points at are called. They're `data-tour="..."` attributes on the
 * real UI, so restyling or moving a component never breaks the tour, and a grep for the name
 * finds both ends.
 */
export const TOUR_TARGETS = {
  nav: '[data-tour="nav"]',
  menuButton: '[data-tour="menu-button"]',
  quickActions: '[data-tour="quick-actions"]',
  lowStock: '[data-tour="low-stock"]',
  recentMovements: '[data-tour="recent-movements"]',
  pageHelp: '[data-tour="page-help"]',
  userMenu: '[data-tour="user-menu"]',
} as const;

/** The everyday stock tasks a user may do, in plain words, for the "shortcuts" step. */
function stockTasks(user: StaffUser): string[] {
  const tasks: string[] = [];
  if (hasPermission(user, "inventory:transfer"))
    tasks.push("send stock from the store to the kitchen");
  if (hasPermission(user, "inventory:waste")) tasks.push("record waste");
  if (hasPermission(user, "inventory:adjust")) tasks.push("correct stock levels");
  return tasks;
}

function joinWithAnd(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * The welcome tour, tailored to what this user may do. Runs on the dashboard, where every
 * target exists. Steps describe *their* menu and *their* tasks, so a cashier isn't told about
 * adjusting stock they can't adjust.
 */
export function buildTourSteps(user: StaffUser): TourStep[] {
  const firstName = user.fullName.split(" ")[0] || user.username;
  const roles = joinWithAnd(user.roles.map(humanizeEnum));
  const tasks = stockTasks(user);
  const canReverse = hasPermission(user, "inventory:reverse");
  const canTransfer = hasPermission(user, "inventory:transfer");
  const canSetUp = canSetUpSystem(user);

  return [
    {
      id: "welcome",
      title: `Welcome, ${firstName}!`,
      body: (
        <>
          <p>This quick tour shows you around. It takes about a minute.</p>
          <p>
            You&apos;re signed in as <strong className="text-fg">{roles}</strong>, so you&apos;ll
            see the screens that role uses.
          </p>
        </>
      ),
    },
    {
      id: "nav",
      target: [TOUR_TARGETS.nav, TOUR_TARGETS.menuButton],
      title: "Your menu",
      body: (
        <>
          <p>
            Every screen you can use is listed here. Screens your role can&apos;t use are hidden, so
            a colleague&apos;s menu may look different from yours.
          </p>
          <p>On a tablet or phone, the menu is behind the ☰ button.</p>
        </>
      ),
    },
    {
      id: "quick-actions",
      target: TOUR_TARGETS.quickActions,
      title: "Shortcuts for your daily tasks",
      body:
        tasks.length > 0 ? (
          <p>
            One tap to {joinWithAnd(tasks)}, or to check what&apos;s in stock. Each form explains
            itself as you fill it in.
          </p>
        ) : (
          <p>
            One tap to check stock levels or look up an item. Your role can look things up but not
            change stock; ask a manager if you need to.
          </p>
        ),
    },
    {
      id: "low-stock",
      target: TOUR_TARGETS.lowStock,
      title: "What's running low",
      body: (
        <p>
          Items at or below their reorder level show up here.
          {canTransfer
            ? " Check it first thing to decide what to send to the kitchen."
            : " An empty list is good news."}
        </p>
      ),
    },
    {
      id: "recent-movements",
      target: TOUR_TARGETS.recentMovements,
      title: "Every change is recorded",
      body: (
        <>
          <p>
            Each time stock changes, a movement is recorded with who did it and when. Nothing is
            ever edited or deleted, so the numbers can always be explained.
          </p>
          <p>
            {canReverse
              ? "Entered something wrong? Open it and press Reverse, then record it again correctly."
              : "Entered something wrong? Tell a manager: they can reverse it."}
          </p>
        </>
      ),
    },
    {
      id: "page-help",
      target: TOUR_TARGETS.pageHelp,
      title: "Not sure what a page does?",
      body: (
        <p>
          Every screen has this button. It explains the page in plain words: what it&apos;s for, how
          to fill it in, and what to do if something goes wrong.
        </p>
      ),
    },
    {
      id: "user-menu",
      target: [TOUR_TARGETS.userMenu, TOUR_TARGETS.menuButton],
      title: "Your account",
      body: (
        <>
          <p>
            Change your password, replay this tour (
            <strong className="text-fg">Show me around</strong>), or sign out here.
          </p>
          <p>Always sign out on a shared device: everything you record is saved under your name.</p>
        </>
      ),
    },
    {
      id: "done",
      title: "You're ready",
      body: (
        <p>
          The <strong className="text-fg">Getting started</strong> list on your dashboard has a few
          things to try next.
          {canSetUp
            ? " It also tracks the steps to set the system up, and ticks them off as you go."
            : " Nothing in it changes any stock."}
        </p>
      ),
    },
  ];
}
