import type { PageHelp } from "@/components/ui";

/** "How this page works" text for the dashboard. Full version: docs/user-guide.md §7.1. */
export const dashboardHelp: PageHelp = {
  title: "Dashboard",
  summary: "Your starting page: shortcuts to your tasks and what needs attention.",
  sections: [
    {
      heading: "Shortcuts",
      content: (
        <p>
          The tiles at the top open the stock tasks your role allows. A colleague with a different
          role sees different tiles.
        </p>
      ),
    },
    {
      heading: "Low stock",
      content: (
        <p>
          Items at or below their reorder level. &quot;Nothing is running low&quot; is good news.
          See everything with <strong>View all</strong>.
        </p>
      ),
    },
    {
      heading: "Recent movements",
      content: <p>The latest stock changes. Click one to see the whole operation.</p>,
    },
    {
      heading: "New here?",
      content: (
        <p>
          Choose <strong>Show me around</strong> in the menu under your name for a one-minute tour.
        </p>
      ),
    },
  ],
};
