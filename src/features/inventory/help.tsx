import type { PageHelp } from "@/components/ui";

/**
 * "How this page works" text for the inventory screens. Plain language for floor staff; the full
 * version is docs/user-guide.md §7–9. Keep the two in step when behaviour changes.
 */

const FILLING_IN_A_STOCK_FORM = {
  heading: "Filling it in",
  content: (
    <ul>
      <li>Add one line per item: type to search for the item, then enter the quantity.</li>
      <li>
        Pick the <strong>unit</strong> you counted in. If the item has a package unit set up (for
        example &quot;bag&quot;), you can enter &quot;2 bag&quot; and the system works out the rest.
      </li>
      <li>
        Use <strong>Add item</strong> for more lines and the bin icon to remove one.
      </li>
    </ul>
  ),
};

const SAFE_TO_RETRY = {
  heading: "Pressed submit twice, or the Wi-Fi dropped?",
  content: (
    <p>
      That&apos;s safe. The system recognises the same submission and records it only once. You may
      see an <strong>Already recorded</strong> notice; there&apos;s nothing else to do.
    </p>
  ),
};

const MADE_A_MISTAKE = {
  heading: "Made a mistake?",
  content: (
    <p>
      Nothing is ever deleted. A manager opens the operation and presses <strong>Reverse</strong>,
      then the right one is recorded again. Both stay in the history, linked together.
    </p>
  ),
};

export const stockLevelsHelp: PageHelp = {
  title: "Stock levels",
  summary: "How much of every item is on hand right now, at each location.",
  sections: [
    {
      heading: "Reading the table",
      content: (
        <ul>
          <li>Quantities are in each item&apos;s base unit (for example g, ml or pcs).</li>
          <li>
            Rows marked <strong>Low</strong> are at or below their reorder level.
          </li>
          <li>Click an item to open its page.</li>
        </ul>
      ),
    },
    {
      heading: "Making a shopping or prep list",
      content: (
        <p>
          Pick a location and tick <strong>Low stock only</strong>. The filters are kept in the
          address bar, so you can bookmark the view or send the link to a colleague.
        </p>
      ),
    },
  ],
};

export const movementsHelp: PageHelp = {
  title: "Movements",
  summary: "The stock history: every change to every balance, newest first.",
  sections: [
    {
      heading: "Reading a row",
      content: (
        <p>
          When it happened, which item, where, the change (green <strong>+</strong> added, red{" "}
          <strong>−</strong> removed), the balance after it, the kind of operation and who recorded
          it. Click a row to see the whole operation.
        </p>
      ),
    },
    {
      heading: "Finding something",
      content: (
        <p>
          Filter by location, by type (transfer, waste, adjustment, reversal) and by a date range.
        </p>
      ),
    },
    {
      heading: "Why nothing can be edited",
      content: (
        <p>
          Entries are permanent, so any stock figure can always be explained by the movements that
          produced it. Mistakes are fixed by reversing, not by editing.
        </p>
      ),
    },
  ],
};

export const operationHelp: PageHelp = {
  title: "Operation",
  summary: "One recorded transfer, waste, adjustment or reversal, and every movement it made.",
  sections: [
    {
      heading: "What's shown",
      content: (
        <p>
          The type, reason, note, who recorded it and when, a <strong>Reference</strong> number, and
          each item it changed. If it was reversed (or reverses another one), a note links the two.
        </p>
      ),
    },
    {
      heading: "Reversing (managers and admins)",
      content: (
        <p>
          <strong>Reverse</strong> records the exact opposite of every movement, with your reason.
          Then record the correct operation. A reversal itself can&apos;t be reversed.
        </p>
      ),
    },
  ],
};

export const transferHelp: PageHelp = {
  title: "Transfer stock",
  summary: "Moves stock from one location to another, usually from the main store to the kitchen.",
  sections: [
    {
      heading: "Steps",
      content: (
        <ul>
          <li>
            Choose <strong>From</strong> and <strong>To</strong> (they must be different).
          </li>
          <li>Add the items and quantities you&apos;re moving.</li>
          <li>
            Press <strong>Post transfer</strong>. You&apos;ll see the recorded operation.
          </li>
        </ul>
      ),
    },
    FILLING_IN_A_STOCK_FORM,
    {
      heading: "If it's refused",
      content: (
        <p>
          A red message explains why and nothing is recorded. The usual cause: the item isn&apos;t
          set up at one of the locations yet. Ask a manager to add it on the item&apos;s page.
        </p>
      ),
    },
    SAFE_TO_RETRY,
    MADE_A_MISTAKE,
  ],
};

export const wasteHelp: PageHelp = {
  title: "Record waste",
  summary: "Records stock that was thrown away, so the stock figures stay true.",
  sections: [
    {
      heading: "Steps",
      content: (
        <ul>
          <li>
            Choose the location and a reason: Spoiled, Expired, Preparation loss, Damaged or Other.
          </li>
          <li>
            Add the items and quantities. Enter them as <strong>positive</strong> numbers; the
            system removes them.
          </li>
          <li>
            With reason <strong>Other</strong>, a note is required: say what happened.
          </li>
        </ul>
      ),
    },
    FILLING_IN_A_STOCK_FORM,
    SAFE_TO_RETRY,
    MADE_A_MISTAKE,
  ],
};

export const adjustmentHelp: PageHelp = {
  title: "Adjust stock",
  summary: "Sets stock straight when the system doesn't match what's really on the shelf.",
  sections: [
    {
      heading: "When to use it",
      content: (
        <ul>
          <li>
            <strong>Opening balance</strong>: entering what you have when you start using the
            system.
          </li>
          <li>
            <strong>Found stock</strong> or <strong>Data correction</strong>: differences found in a
            stock count.
          </li>
          <li>
            Not for a form that was filled in wrongly: <strong>reverse</strong> that operation
            instead, so the history shows what really happened.
          </li>
        </ul>
      ),
    },
    {
      heading: "Quantities have a sign",
      content: (
        <p>
          <strong>5</strong> adds five, <strong>-5</strong> removes five. A note is always required:
          say why, for example &quot;Weekly count, 4 Dec&quot;.
        </p>
      ),
    },
    FILLING_IN_A_STOCK_FORM,
    SAFE_TO_RETRY,
  ],
};

export const ledgerCheckHelp: PageHelp = {
  title: "Ledger check",
  summary: "Confirms every stored stock balance equals the sum of its movements.",
  sections: [
    {
      heading: "Reading the result",
      content: (
        <p>
          A healthy system shows <strong>All balances match the ledger</strong>. If discrepancies
          are listed, something outside the app changed the database: send the list to whoever
          maintains the system. Nothing here changes any data.
        </p>
      ),
    },
  ],
};
