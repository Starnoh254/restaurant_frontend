# Frontend Architecture

This document explains **how the frontend works and why it is built this way**. Read it once
end to end; afterwards use it as a reference.

- [1. The big picture](#1-the-big-picture)
- [2. What happens when you open a page](#2-what-happens-when-you-open-a-page)
- [3. Sessions, CSRF and sign-in](#3-sessions-csrf-and-sign-in)
- [4. Talking to the backend: the API client](#4-talking-to-the-backend-the-api-client)
- [5. Server state: TanStack Query](#5-server-state-tanstack-query)
- [6. Forms and validation](#6-forms-and-validation)
- [7. Stock operations and idempotency](#7-stock-operations-and-idempotency)
- [8. Permissions in the UI](#8-permissions-in-the-ui)
- [9. Folder structure and module rules](#9-folder-structure-and-module-rules)
- [10. Anatomy of a feature module](#10-anatomy-of-a-feature-module)
- [11. Error handling, layer by layer](#11-error-handling-layer-by-layer)
- [12. Decisions and trade-offs](#12-decisions-and-trade-offs)
- [13. Known limitations and next steps](#13-known-limitations-and-next-steps)

---

## 1. The big picture

```mermaid
flowchart LR
  B[Browser<br/>React UI] -- "pages + /api/v1/*<br/>(same origin, cookies)" --> N[Next.js server<br/>:3000]
  N -- "rewrite /api/v1/*" --> S[Spring Boot<br/>:8080]
  S --> DB[(PostgreSQL)]
```

- The **browser only ever talks to Next.js**. It loads pages from it and calls `/api/v1/...` on
  the same origin.
- **Next.js forwards** every `/api/v1/*` request to Spring Boot unchanged (a _rewrite_ in
  `next.config.ts`). This is the "thin BFF" (Backend-for-Frontend) from the backend's
  `docs/architecture.md`: Next.js never re-implements business rules and never touches the DB.
- **Spring Boot owns everything that matters**: authentication, authorization, validation,
  business rules and data. The frontend's job is to present data, guide the user, and report
  the backend's answers clearly.

**Rule of thumb:** if a rule protects data, it lives in the backend. The frontend may _mirror_ a
rule to give instant feedback (e.g. "quantity must be > 0"), but the backend always re-checks.

## 2. What happens when you open a page

Take `http://localhost:3000/inventory/stock`:

```mermaid
sequenceDiagram
  participant U as Browser
  participant P as proxy.ts
  participant N as Next.js page
  participant Q as TanStack Query
  participant S as Spring Boot
  U->>P: GET /inventory/stock
  alt no JSESSIONID cookie
    P-->>U: 307 → /login?next=/inventory/stock
  else cookie present
    P->>N: continue
    N-->>U: HTML shell + JS (layout, "Checking your session…")
    U->>Q: AuthGuard: useCurrentUser()
    Q->>S: GET /api/v1/auth/me
    alt 401 (expired session)
      S-->>U: 401 → AuthGuard redirects to /login?next=...
    else 200
      S-->>Q: { fullName, roles, ... }
      U->>U: render AppShell + StockLevelsScreen
      Q->>S: GET /api/v1/inventory/balances?page=0&size=50
      S-->>Q: { content, page }
      U->>U: render the table
    end
  end
```

The files involved, in order:

| Step | File                                                     | Responsibility                                                                              |
| ---- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1    | `src/proxy.ts`                                           | _Optimistic_ check: no session cookie → redirect to `/login`. Cheap, runs before rendering. |
| 2    | `src/app/layout.tsx`                                     | Root HTML, fonts, `<Providers>` (Query client + toasts).                                    |
| 3    | `src/app/(app)/layout.tsx`                               | Wraps every signed-in page in `<AuthGuard>` and `<AppShell>`.                               |
| 4    | `src/features/auth/components/auth-guard.tsx`            | _Real_ check via `/auth/me`; shows loading, error, or redirects.                            |
| 5    | `src/app/(app)/inventory/stock/page.tsx`                 | The route: sets the title, renders the screen inside `<Suspense>`.                          |
| 6    | `src/features/inventory/screens/stock-levels-screen.tsx` | The page body: filters, table, data hooks.                                                  |

Why two checks (proxy **and** AuthGuard)? The proxy can only see _whether_ a cookie exists, not
whether Spring still accepts it. It avoids rendering a page for users who are obviously signed out;
`AuthGuard` handles everything else (expired sessions, backend down).

## 3. Sessions, CSRF and sign-in

The backend uses **server-side sessions**: after login Spring sets an `HttpOnly` cookie
`JSESSIONID`. JavaScript can't read it (so an XSS bug can't steal it); the browser simply attaches
it to every request.

Because the browser attaches cookies automatically, _any_ website could make your browser send a
POST to our API. **CSRF protection** stops that:

1. `GET /api/v1/auth/csrf` makes Spring set a readable cookie `XSRF-TOKEN`.
2. Every POST/PUT/PATCH/DELETE must copy that cookie's value into the header `X-XSRF-TOKEN`.
3. Another site can make the browser _send_ our cookies but cannot _read_ them, so it can't build
   the header. Spring rejects the request with `403 csrf-token-invalid`.

All of this is automated in `src/lib/api/csrf.ts` + `src/lib/api/client.ts`. **You never handle
CSRF in feature code.**

Sign-in flow (`features/auth/components/login-form.tsx`):

1. Validate the form locally (Zod).
2. `POST /auth/login` (the client fetches the CSRF cookie first if needed).
3. On success: clear all cached data from any previous user, store the returned user as "me",
   and navigate to `?next=` (sanitised by `safeNextPath` to block open-redirect attacks) or
   `/dashboard`.
4. On 401: show the same generic "Invalid username or password" for every failure, as the
   backend does, so the UI doesn't reveal which usernames exist.

Session expiry: when **any** request returns 401, `app/providers.tsx` invalidates the "me"
query. It refetches, gets `null`, and `AuthGuard` sends the user to `/login?next=<current page>`.

Sign-out: `POST /auth/logout`, then the whole query cache is cleared so the next person on a
shared tablet sees nothing of the previous user.

## 4. Talking to the backend: the API client

`src/lib/api/client.ts` is the only code that calls `fetch`. It:

- prefixes `/api/v1` and builds query strings (dropping empty filters);
- sends/receives JSON;
- adds `X-XSRF-TOKEN` to mutations and retries **once** if the token was stale;
- adds `Idempotency-Key` when asked;
- converts error responses to `ApiError` and connection failures to `NetworkError`.

Every feature has an `api.ts` that is just a list of typed endpoint functions:

```ts
// features/catalogue/api.ts
export const catalogueApi = {
  listItems: (filters: ItemFilters, signal?: AbortSignal) =>
    api.get<Page<Item>>("/items", { ...filters }, signal),
  createItem: (body: ItemRequest) => api.post<Item>("/items", body),
};
```

The TypeScript types in each feature's `types.ts` **mirror the backend DTOs** (each file names
the Java class it mirrors). When a backend DTO changes, update the matching type.

### Errors from the backend

Spring returns [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457) for every error.
`ApiError` exposes the useful parts:

| Property        | Example                                     | Used for                                                     |
| --------------- | ------------------------------------------- | ------------------------------------------------------------ |
| `status`        | `422`                                       | Branching (401 → sign in, 403 → no access…)                  |
| `message`       | "Not enough stock of Rice at KITCHEN"       | Showing to the user                                          |
| `code`          | `INSUFFICIENT_STOCK`                        | Mapping business errors to a form field                      |
| `fieldErrors`   | `[{ field: "lines[0].quantity", message }]` | Showing errors under inputs                                  |
| `correlationId` | `65448ba5-…`                                | Shown as "Reference" so support can find the server log line |

## 5. Server state: TanStack Query

Almost all state in this app is **server state** (data owned by the backend). Instead of
`useEffect` + `useState` + loading flags in every component, we use TanStack Query, which gives
caching, de-duplication, background refresh, retries and cancellation for free.

Each feature defines **query keys** and **hooks**:

```ts
export const catalogueKeys = {
  all: ["catalogue"] as const,
  items: () => [...catalogueKeys.all, "items"] as const,
  itemList: (filters: ItemFilters) => [...catalogueKeys.items(), "list", filters] as const,
  item: (id: Id) => [...catalogueKeys.items(), "detail", id] as const,
};

export function useItems(filters: ItemFilters) {
  return useQuery({
    queryKey: catalogueKeys.itemList(filters),
    queryFn: ({ signal }) => catalogueApi.listItems(filters, signal),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  });
}
```

Keys are **hierarchical**, so after a mutation you can refresh broadly or narrowly:
`invalidateQueries({ queryKey: catalogueKeys.items() })` refreshes every item list and detail.

Defaults (`app/providers.tsx`):

| Setting                | Value                                               | Why                                                                                             |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `staleTime`            | 30 s (units 10 min, locations 30 min, operations ∞) | Avoid refetching on every mount; reference data rarely changes; posted operations never change. |
| Query `retry`          | Only 5xx/network, max 2                             | Retrying a 400/403/404 can't succeed.                                                           |
| Mutation `retry`       | Never                                               | A write must be retried deliberately (see idempotency below).                                   |
| `refetchOnWindowFocus` | On                                                  | Returning to the tab shows fresh stock levels.                                                  |

**Other state:**

- **URL state**: list filters and page numbers live in the query string (`useUrlState`), so they
  survive refresh, work with Back, and can be shared as links.
- **Form state**: React Hook Form.
- **UI state** (dialog open, drawer open): plain `useState` in the component that owns it.

There is deliberately **no global store** (Redux/Zustand). Nothing needs it yet.

## 6. Forms and validation

Every form follows the same pattern:

```tsx
const form = useForm<ItemFormValues>({ resolver: zodResolver(itemFormSchema), defaultValues });

<FormField label="Name" error={form.formState.errors.name?.message} required>
  <Input {...form.register("name")} />
</FormField>;
```

- **Zod schemas** (`features/*/schemas.ts`) copy the backend's Bean Validation limits so users get
  instant feedback. Each schema names the Java class it mirrors.
- **`<FormField>`** wires label, `aria-invalid`, `aria-describedby` and the error text, so every
  form is accessible without boilerplate.
- **Server errors** are mapped back onto fields: `applyServerErrors` for 400 field errors
  (`lines[0].quantity` → `lines.0.quantity`) and `applyApiErrorToForm` for business codes
  (`ITEM_CODE_TAKEN` → the Code input). Anything that can't be placed on a field is shown as a
  banner by `<MutationError>`.
- **Decimal input**: quantities use text inputs with `inputMode="decimal"` (not `type="number"`,
  which accepts `1e5` and changes value on scroll) and the `decimalString()` validator, which
  enforces the backend's `@Digits(integer, fraction)` limits.
- **Gotcha**: react-hook-form submits **disabled** inputs as `undefined`. Where a field must be
  read-only, either render it as text (see the reorder-level dialog) or make the schema tolerate
  `undefined` (see `stockTracked`).

## 7. Stock operations and idempotency

Transfers, waste, adjustments and reversals change stock, so they must **never be posted twice**,
even if the network drops after the server committed and the user clicks again.

The backend supports an `Idempotency-Key` header: the same key + same body returns the original
result (`200` + `Idempotent-Replayed: true`) instead of posting again. `useIdempotencyKey()`
implements the client side:

| Situation                                               | Key                                                                  |
| ------------------------------------------------------- | -------------------------------------------------------------------- |
| First submit                                            | new UUID                                                             |
| Retry with the **same** payload (timeout, double click) | **same** key → safe replay                                           |
| User edits the form after an error, then submits        | **new** key (the backend rejects a reused key with a different body) |
| After success                                           | reset, so the next operation is new                                  |

All three stock forms share `StockOperationForm`, which also owns the item-lines editor, error
display and the redirect to the posted operation (where the new balances are shown). The
transfer/waste/adjustment screens only declare their header fields and schema.

## 8. Permissions in the UI

`features/auth/permissions.ts` holds one table that mirrors the backend's `@PreAuthorize` rules:

```ts
"inventory:waste": ["ADMIN", "MANAGER", "STORE_OPERATOR", "KITCHEN"],
```

Use it through:

- `usePermission("inventory:waste")`: a boolean in components;
- `<Can permission="catalogue:edit">…</Can>`: show/hide a button;
- `<RequirePermission permission="staff:manage">…</RequirePermission>`: a whole screen;
- `permission` on a nav item in `components/layout/nav-config.ts`: hide menu entries.

**This is not security.** It only avoids showing buttons that would fail. The backend enforces
every rule and returns 403 regardless of what the UI shows.

## 9. Folder structure and module rules

```
src/
├── app/                      ROUTES ONLY: URL → screen, page titles, layouts
│   ├── layout.tsx            Root HTML + <Providers>
│   ├── providers.tsx         TanStack Query client, toasts, global 401 handling
│   ├── login/page.tsx
│   └── (app)/                Route group (no URL segment): every signed-in page
│       ├── layout.tsx        <AuthGuard><AppShell>
│       ├── dashboard/page.tsx
│       ├── catalogue/items/[id]/page.tsx  ...
│       └── inventory/...     staff/...    account/...
├── features/                 BUSINESS MODULES
│   ├── auth/  catalogue/  inventory/  staff/  dashboard/
├── components/
│   ├── ui/                   Design system: generic, no data fetching
│   ├── data/                 Generic + data-aware: DataTable, QueryError, SearchInput
│   └── layout/               App shell: sidebar, drawer, user menu, nav-config
├── hooks/                    Generic hooks: useUrlState, useDebouncedValue, useIdempotencyKey
├── lib/                      Framework-free code
│   ├── api/                  client, csrf, errors, shared types (Page<T>)
│   ├── forms/                applyServerErrors, decimalString
│   └── utils/                cn(), formatting
├── test/setup.ts             Vitest setup
└── proxy.ts                  Signed-out redirect
```

### Dependency rules

Imports may only point **downwards** in this list:

```
app/                       (composes everything)
  ↓
features/dashboard         (composition feature)
  ↓
features/inventory  →  features/catalogue   (inventory may use catalogue, never the reverse)
features/staff
  ↓
features/onboarding        (tour + checklist; any feature or layout may use it)
  ↓
features/auth              (everyone may use auth)
  ↓
components/  hooks/
  ↓
lib/
```

- `lib/` never imports React components; `components/ui` never imports a feature.
- A feature is imported **only through its `index.ts`** (`@/features/catalogue`), never
  `@/features/catalogue/components/...`. The index is the feature's public API; everything
  else is private and can be refactored freely.
- When two features must appear on one page, **the page composes them**. Example:
  `app/(app)/catalogue/items/[id]/page.tsx` renders the catalogue's `ItemDetailScreen` and passes
  the inventory's `ItemStockCard` as a child, so catalogue never imports inventory. This mirrors the
  backend, where inventory depends on catalogue and not the other way round.

## 10. Anatomy of a feature module

Every feature has the same files, so you always know where to look:

| File                     | Contains                                                        | React? |
| ------------------------ | --------------------------------------------------------------- | ------ |
| `types.ts`               | TypeScript mirrors of the backend DTOs and enums                | no     |
| `api.ts`                 | One function per endpoint, built on `lib/api/client`            | no     |
| `hooks.ts`               | Query keys + `useXxx` query/mutation hooks + cache invalidation | yes    |
| `schemas.ts`             | Zod form schemas + form-values → request mappers                | no     |
| `rules.ts` / `labels.ts` | UI-side mirrors of domain rules, display labels                 | no     |
| `components/`            | Feature-specific building blocks (forms, dialogs, cards)        | yes    |
| `screens/`               | One component per page body; what `app/**/page.tsx` renders     | yes    |
| `index.ts`               | The public API                                                  | —      |

Data flows one way: **screen → hook → api → client → backend**, and back as typed data.

## 11. Error handling, layer by layer

| Where it fails              | What the user sees                                             | Code                                     |
| --------------------------- | -------------------------------------------------------------- | ---------------------------------------- |
| Form value invalid (client) | Message under the field                                        | Zod schema + `<FormField>`               |
| 400 field errors (server)   | Message under the field                                        | `applyServerErrors`                      |
| 409/422 business error      | Under the field if mapped, else a red banner with reference id | `applyApiErrorToForm`, `<MutationError>` |
| A list/detail fails to load | Inline error with **Try again** and reference id               | `<QueryError>`, `<DataTable error>`      |
| 401 anywhere                | Redirect to sign-in, then back                                 | `providers.tsx` + `AuthGuard`            |
| 403 page                    | "You don't have access"                                        | `<RequirePermission>`                    |
| Backend down / network      | "Cannot reach the server…"                                     | `NetworkError`                           |
| Rendering bug               | "This page crashed" + Try again, inside the shell              | `app/(app)/error.tsx`                    |
| Unknown URL                 | Friendly 404                                                   | `app/not-found.tsx`                      |

## 12. Decisions and trade-offs

| Decision                                                                              | Why                                                                                                                                                                 | Trade-off                                                                 |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Rewrite proxy** instead of calling Spring from the browser                          | Same-origin cookies, no CORS, backend URL stays private                                                                                                             | One extra hop through Next.js                                             |
| Rewrite instead of a custom Route Handler proxy                                       | Streams bodies, zero code, no header-forwarding bugs                                                                                                                | Can't transform requests; add a Route Handler later if that's ever needed |
| **Client-side data fetching** (TanStack Query) rather than Server Components fetching | Every page is behind a session; data must be fresh and interactive (filters, paging, mutations). Server fetching would need cookie forwarding and duplicate caching | First paint shows a loading state instead of data                         |
| `cacheComponents` / PPR **disabled**                                                  | They optimise public, cacheable pages; this app has none. Turning them off removes a whole mental model                                                             | Re-enable if public pages are ever added                                  |
| Own UI components (no component library)                                              | Small, readable, fits the design tokens exactly, nothing to learn but React + Tailwind                                                                              | We maintain them (they are short)                                         |
| Native `<dialog>` and `<select>`                                                      | Accessibility, focus trapping and mobile pickers for free                                                                                                           | Less visual control over native select menus                              |
| Searchable `ItemPicker` that queries the API                                          | Works with thousands of items                                                                                                                                       | Network request while typing (debounced)                                  |
| Permissions table mirrored in the UI                                                  | Hide buttons that would 403                                                                                                                                         | Must be kept in sync with the backend (one file)                          |
| Quantities as JS `number`                                                             | Exact for any realistic restaurant quantity; simple                                                                                                                 | Values beyond ~15 significant digits would lose precision                 |

## 13. Known limitations and next steps

- **Item names in pickers** come from a search of active items (10 per query). Inactive items
  can't be selected for transfers (the backend forbids it); adjustments of inactive items would
  need the picker's `active` filter relaxed.
- **Ledger check** shows item ids, not names (the endpoint returns ids only).
- **Operation detail** doesn't show who posted it: the endpoint returns `actorId` only. The
  Movements list shows the username.
- **No end-to-end tests yet.** Add Playwright against a seeded backend when the POS screens arrive.
- **POS, kitchen, purchasing, recipes, production**: not built yet because the backend doesn't
  have those modules. Each will be a new folder in `features/` following section 10.
