# Design System

The look and the reusable building blocks of the app. **Rule #1: never build the same UI twice.**
If you need a button, card, table, dialog or field, it already exists here. If something is
missing and you'll need it in more than one place, add it here, not inside a feature.

```ts
import { Button, Card, CardHeader, Dialog, FormField, Input } from "@/components/ui";
import { DataTable, QueryError, SearchInput } from "@/components/data";
```

---

## 1. Visual direction

A calm, warm back-office look for long shifts on desktops and tablets:

- **Warm neutrals** (stone greys) instead of cold blue-greys; **one accent**: a burnt orange
  (`primary`) used for primary actions, active navigation and focus rings.
- **Dark sidebar, light content**: clear separation between navigation and work area.
- **Status colours carry meaning only**: green = OK / stock in, red = danger / low / stock out,
  amber = attention (adjustments), blue = information (transfers).
- **Automatic dark mode** following the operating system (`prefers-color-scheme`).
- **Touch-friendly**: controls are 40px tall (`md`), 48px for the sign-in button; the sidebar
  becomes a drawer below 1024px.
- **Accessible by default**: visible focus ring everywhere, labelled controls, ARIA live regions
  for toasts, `prefers-reduced-motion` respected; colours chosen to meet WCAG AA text contrast
  (spot-checked, not audited with a tool yet).

## 2. Design tokens

All colours are CSS variables in `src/app/globals.css`, exposed as Tailwind utilities.
**Use the token, never a raw Tailwind colour** (`bg-primary`, not `bg-orange-700`). That is what
makes dark mode and re-branding a one-file change.

| Token                                                 | Utility examples                                             | Use for                              |
| ----------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------ |
| `bg`                                                  | `bg-bg`                                                      | Page background                      |
| `surface` / `surface-muted`                           | `bg-surface`, `bg-surface-muted`                             | Cards, inputs / table headers, hover |
| `border` / `border-strong`                            | `border-border`                                              | Dividers, outlines / hover outlines  |
| `fg` / `fg-muted`                                     | `text-fg`, `text-fg-muted`                                   | Main text / secondary text           |
| `primary` (+ `-hover`, `-fg`, `-soft`)                | `bg-primary text-primary-fg`, `bg-primary-soft text-primary` | Main actions, accents                |
| `danger` / `success` / `warning` / `info` (+ `-soft`) | `text-danger`, `bg-success-soft`                             | Status only                          |
| `ring`                                                | (used by `:focus-visible`)                                   | Focus outline                        |
| `sidebar` (+ `-fg`, `-active`)                        | `bg-sidebar`                                                 | Navigation panel                     |

Typography: Geist Sans (UI) and Geist Mono (codes, ids). Page titles `text-2xl font-semibold`,
card titles `text-base font-semibold`, body `text-sm`.

To change the brand colour, edit `--primary`, `--primary-hover`, `--primary-soft` and `--ring`
in both the light `:root` and the dark media query. Nothing else.

## 3. Components (`src/components/ui`)

Generic, stateless (or locally stateful), no data fetching. All accept `className` to tweak
spacing; conflicting Tailwind classes are resolved by `cn()` so the caller wins.

### Button / ButtonLink

```tsx
<Button>Save</Button>                                    // primary, md
<Button variant="secondary" size="sm">Cancel</Button>
<Button variant="danger" loading={mutation.isPending}>Delete</Button>
<Button variant="ghost" size="icon" aria-label="Close"><X className="h-4 w-4" /></Button>
<Button type="submit" icon={<Plus className="h-4 w-4" />}>Add</Button>
<ButtonLink href="/catalogue/items/new">New item</ButtonLink>  // a real link styled as a button
```

- Variants: `primary` · `secondary` · `ghost` · `danger`. Sizes: `sm` · `md` · `lg` · `icon`.
- `loading` shows a spinner **and disables** the button (prevents double submits).
- Defaults to `type="button"`; submit buttons must say `type="submit"`.
- Icon-only buttons **must** have an `aria-label`.

### Form controls

```tsx
<FormField label="Name" error={errors.name?.message} hint="Shown on receipts" required>
  <Input {...register("name")} />
</FormField>

<FormField label="Type" error={errors.type?.message}>
  <Select options={[{ value: "A", label: "Alpha" }]} placeholder="Choose…" {...register("type")} />
</FormField>

<Textarea rows={2} {...register("note")} />
<Checkbox label="Track stock" description="Record levels and movements" {...register("tracked")} />
```

- `FormField` injects `id`, `aria-invalid`, `aria-describedby` and `required` into its single
  child, renders the label, and shows the error (red) or the hint (grey).
- `Input`, `Select`, `Textarea` share one look (`controlClasses`); invalid state is driven by
  `aria-invalid`, so the red border and the screen-reader announcement always agree.
- `Select` is a styled native `<select>`; pass `placeholder` to add an empty first option.

### Layout and content

| Component                                                  | Example                                                                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `PageHeader`                                               | `<PageHeader title="Items" description="…" actions={<Button/>} back={{ href, label }} help={itemsHelp} />`. Top of every screen.     |
| `Card`, `CardHeader`, `CardBody`, `CardFooter`             | `<Card><CardHeader title="Details" actions={…}/><CardBody>…</CardBody><CardFooter>buttons</CardFooter></Card>`                       |
| `Badge`, `StatusBadge`                                     | `<Badge tone="danger">Low</Badge>`, `<StatusBadge active={user.active} />`. Tones: neutral, primary, success, warning, danger, info. |
| `Alert`                                                    | `<Alert tone="warning" title="Careful">Body</Alert>`. Inline messages; `danger` is announced immediately.                            |
| `EmptyState`                                               | `<EmptyState icon={Package} title="No items yet" description="…" action={<Button/>} />`                                              |
| `Spinner`, `LoadingBlock`, `Skeleton`                      | Inline spinner; centred "Loading…"; grey placeholder bars.                                                                           |
| `Table`, `THead`, `TBody`, `Tr`, `Th`, `Td`, `CellSubtext` | Low-level table parts. Prefer `DataTable`.                                                                                           |
| `Pagination`                                               | `<Pagination page={data.page} onPageChange={setPage} />`. Understands Spring pages (0-based).                                        |

### Overlays and feedback

```tsx
<Dialog open={open} onClose={close} title="New unit" description="…"
        footer={<><Button variant="secondary" onClick={close}>Cancel</Button>
                 <Button type="submit" form="unit-form">Create</Button></>}>
  <form id="unit-form" onSubmit={onSubmit}>…</form>
</Dialog>

<ConfirmDialog open={open} onClose={close} onConfirm={doIt} destructive
               title="Deactivate Jane?" description="They can no longer sign in." confirmLabel="Deactivate" />

const toast = useToast();
toast.success("Item saved");
toast.error("Couldn't save", error.message);
```

- `Dialog` uses the native `<dialog>` element: focus trap, Escape and backdrop click to close,
  and the page behind becomes inert. A form inside the body can be submitted by a footer button
  via `form="<form id>"`.
- `ConfirmDialog` is for anything hard to undo.
- `HelpButton` ("How this page works") is added by `PageHeader`'s `help` prop. Every screen should
  have one; write the `PageHelp` text in the feature's `help.tsx`, in plain words for floor staff.
- `Tour` is a generic guided tour (`steps`, `open`, `onClose`). Steps point at elements by
  `data-tour="..."` attributes, with fallbacks for responsive layouts. Used by the onboarding
  feature; see [user-guide.md §3](user-guide.md#3-finding-your-way-around).
- Toasts disappear after 5 s, stack up to 4, and are read aloud by screen readers.

## 4. Data components (`src/components/data`)

Generic but aware of loading/error/paging. Use them for every remote list.

### DataTable

```tsx
const columns: Column<Item>[] = [
  { key: "name", header: "Name", cell: (item) => item.name },
  {
    key: "qty",
    header: "On hand",
    className: "text-right",
    cell: (row) => formatQuantity(row.quantity, row.unit),
  },
];

<DataTable
  caption="Items" // accessible name (visually hidden)
  columns={columns}
  rows={query.data?.content}
  rowKey={(item) => item.id}
  isLoading={query.isPending} // → skeleton rows
  error={query.error} // → QueryError with retry
  onRetry={() => query.refetch()}
  empty={<EmptyState title="No items yet" />}
  page={query.data?.page} // optional → pagination
  onPageChange={(p) => setParams({ page: p || null })}
/>;
```

### QueryError / MutationError

`<QueryError error onRetry title />` for failed loads; `<MutationError error />` for failed
saves. Both show the backend's message and its `correlationId` as "Reference".

### SearchInput

`<SearchInput value={q} onSearch={(text) => setParams({ q: text, page: null })} />`: debounced
(300 ms) so typing doesn't fire a request per keystroke.

## 5. Feature-level reusable components

Reusable _within the business domain_, exported from the feature's `index.ts`:

| Component                             | Feature   | Purpose                                                            |
| ------------------------------------- | --------- | ------------------------------------------------------------------ |
| `ItemPicker`                          | catalogue | Searchable item combobox (keyboard: ↑ ↓ Enter Esc)                 |
| `ItemTypeBadge`                       | catalogue | Coloured item type label                                           |
| `LocationSelect`                      | inventory | `<Select>` filled with stock locations                             |
| `QuantityLinesField`                  | inventory | Item + quantity + unit rows for any stock form                     |
| `StockOperationForm`                  | inventory | Shell for every stock-posting form (idempotency, errors, redirect) |
| `OperationTypeBadge`, `QuantityDelta` | inventory | Ledger display: type pill, coloured `+2 kg` / `−500 g`             |
| `Can`, `RequirePermission`            | auth      | Show UI only for permitted roles                                   |

## 6. Checklist for new UI

- [ ] Built from existing components; nothing copy-pasted from another screen.
- [ ] Only design tokens for colours.
- [ ] Every input wrapped in `FormField` (or has an `aria-label`).
- [ ] Icon-only buttons have `aria-label`; decorative icons have `aria-hidden`.
- [ ] Loading, empty and error states handled (free with `DataTable`).
- [ ] Works at 375px wide (phone) and in dark mode.
- [ ] Keyboard: everything reachable with Tab, dialogs close with Escape.
