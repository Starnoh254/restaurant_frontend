import type { PageHelp } from "@/components/ui";

/** "How this page works" text for the account screen. Full version: docs/user-guide.md §11. */
export const accountHelp: PageHelp = {
  title: "My account",
  summary: "Your profile and your password.",
  sections: [
    {
      heading: "Profile",
      content: <p>Your name, username and roles. Ask a manager if any of them need changing.</p>,
    },
    {
      heading: "Changing your password",
      content: (
        <p>
          Enter your current password, then the new one twice (at least 8 characters). You stay
          signed in afterwards.
        </p>
      ),
    },
  ],
};
