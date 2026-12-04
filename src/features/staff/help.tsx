import type { PageHelp } from "@/components/ui";

/** "How this page works" text for the staff screen. Full version: docs/user-guide.md §10. */
export const staffHelp: PageHelp = {
  title: "Staff",
  summary: "Everyone who can sign in, and what each person may do.",
  sections: [
    {
      heading: "Adding someone",
      content: (
        <p>
          Press <strong>Add staff member</strong>, give them a username, their full name, a first
          password and at least one role. Hand over the password privately and ask them to change it
          after their first sign-in: their Getting started list reminds them.
        </p>
      ),
    },
    {
      heading: "Roles",
      content: (
        <ul>
          <li>
            <strong>Cashier</strong>: looks things up.
          </li>
          <li>
            <strong>Kitchen</strong>: also records waste.
          </li>
          <li>
            <strong>Store operator</strong>: also transfers stock.
          </li>
          <li>
            <strong>Manager</strong>: everything above, plus adjustments, reversals, the catalogue
            and staff.
          </li>
          <li>
            <strong>Admin</strong>: everything. Only admins can grant or remove the Admin role.
          </li>
        </ul>
      ),
    },
    {
      heading: "Someone leaving",
      content: (
        <p>
          <strong>Deactivate</strong> their account: they can&apos;t sign in any more, but their
          name stays on everything they recorded. Give everyone their own account rather than
          sharing one, so the history shows who did what.
        </p>
      ),
    },
  ],
};
