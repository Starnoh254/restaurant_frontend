import type { PageHelp } from "@/components/ui";

/** "How this page works" text for the catalogue screens. Full version: docs/user-guide.md §6. */

export const itemsHelp: PageHelp = {
  title: "Items",
  summary: "Everything the restaurant buys, makes or sells.",
  sections: [
    {
      heading: "Finding an item",
      content: (
        <p>
          Search by name or code, and filter by type or by active/inactive. Click an item to see its
          details, unit conversions and stock.
        </p>
      ),
    },
    {
      heading: "Inactive items",
      content: (
        <p>
          Deactivated items disappear from the item pickers in stock forms, but their history is
          kept. A manager can activate them again.
        </p>
      ),
    },
    {
      heading: "Adding items (managers and admins)",
      content: (
        <p>
          Press <strong>New item</strong>. Choose the base unit carefully: it can&apos;t change once
          stock has moved.
        </p>
      ),
    },
  ],
};

export const itemFormHelp: PageHelp = {
  title: "New item",
  summary: "Adds something the restaurant buys, makes or sells to the catalogue.",
  sections: [
    {
      heading: "The fields",
      content: (
        <ul>
          <li>
            <strong>Name</strong>: what staff call it, e.g. &quot;Basmati rice&quot;.
          </li>
          <li>
            <strong>Code</strong>: optional short code, e.g. RICE-BAS.
          </li>
          <li>
            <strong>Type</strong>: the form explains each one as you choose it.
          </li>
          <li>
            <strong>Base unit</strong>: what all stock of this item is counted in (g, ml, pcs). It
            can&apos;t change once stock has moved.
          </li>
        </ul>
      ),
    },
    {
      heading: "After creating it",
      content: (
        <p>
          On the item&apos;s page, add <strong>unit conversions</strong> for packages you buy in (1
          bag = 25000 g) and <strong>add it to a location</strong> (main store, kitchen) so stock
          can be recorded there.
        </p>
      ),
    },
  ],
};

export const itemDetailHelp: PageHelp = {
  title: "Item",
  summary: "One item's details, its package sizes, and how much is in stock at each location.",
  sections: [
    {
      heading: "Unit conversions",
      content: (
        <p>
          Tell the system how big a package is <em>for this item</em>, e.g. 1 bag = 25000 g. Staff
          can then type &quot;2 bag&quot; in any stock form. Units of the same kind (kg ↔ g, l ↔ ml)
          convert automatically, so you don&apos;t add those.
        </p>
      ),
    },
    {
      heading: "Stock at each location",
      content: (
        <ul>
          <li>
            An item must be <strong>added to a location</strong> before stock can be recorded there.
          </li>
          <li>
            A <strong>reorder level</strong> makes the item show as Low on the dashboard when it
            falls to that amount. Leave it empty for no alert.
          </li>
          <li>A location can only be removed while no stock has ever moved there.</li>
        </ul>
      ),
    },
    {
      heading: "Deactivate",
      content: (
        <p>
          Hides the item from stock forms but keeps its history. Use it instead of deleting things
          you no longer stock.
        </p>
      ),
    },
  ],
};

export const unitsHelp: PageHelp = {
  title: "Units of measure",
  summary: "The units quantities are counted in, grouped by what they measure.",
  sections: [
    {
      heading: "Physical units",
      content: (
        <p>
          g, kg, ml, l, pcs and so on convert automatically within their group: 1 kg is always 1000
          g.
        </p>
      ),
    },
    {
      heading: "Package units",
      content: (
        <p>
          bag, crate, carton: their size is different for each item, so you set it on the
          item&apos;s page. Managers add new ones with <strong>New package unit</strong>.
        </p>
      ),
    },
  ],
};
