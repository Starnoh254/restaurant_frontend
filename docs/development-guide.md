# Development Guide

Practical recipes and conventions. For the _why_, see [architecture.md](architecture.md); for UI
components, see [design-system.md](design-system.md); for install/offline behaviour, see [pwa.md](pwa.md).

- [1. Daily workflow](#1-daily-workflow)
- [2. Recipe: add an endpoint to an existing feature](#2-recipe-add-an-endpoint-to-an-existing-feature)
- [3. Recipe: add a new screen](#3-recipe-add-a-new-screen)
- [4. Recipe: add a form](#4-recipe-add-a-form)
- [5. Recipe: add a new feature module](#5-recipe-add-a-new-feature-module)
- [6. Recipe: add a reusable UI component](#6-recipe-add-a-reusable-ui-component)
- [7. Conventions](#7-conventions)
- [8. Testing](#8-testing)
- [9. When the backend changes](#9-when-the-backend-changes)
- [10. Troubleshooting](#10-troubleshooting)

---

## 1. Daily workflow

```powershell
# terminal 1: backend (from ../restaurant-backend)
./mvnw.cmd spring-boot:run

# terminal 2: frontend
npm run dev            # http://localhost:3000
npm run test:watch     # optional, re-runs tests on save
```

Before committing: `npm run check` (typecheck + lint + tests) and `npm run format`.

Useful while developing:

- **Browser DevTools → Network**: every API call is visible as `/api/v1/...`. Error responses
  show the ProblemDetail JSON, including `correlationId`; search the backend log for it.
- **Swagger UI** (backend): `http://localhost:8080/swagger-ui.html` shows exact request/response
  shapes.

## 2. Recipe: add an endpoint to an existing feature

Example: the backend adds `GET /api/v1/items/{id}/history`.

1. **Type** the response in `features/catalogue/types.ts` (mirror the Java DTO, note its name):
   ```ts
   /** Mirrors ItemHistoryResponse.java. */
   export interface ItemHistoryEntry {
     at: IsoDateTime;
     change: string;
     actor: string;
   }
   ```
2. **API function** in `features/catalogue/api.ts`:
   ```ts
   itemHistory: (id: Id, signal?: AbortSignal) =>
     api.get<ItemHistoryEntry[]>(`/items/${enc(id)}/history`, undefined, signal),
   ```
3. **Hook** in `features/catalogue/hooks.ts` (add a key to the key factory first):
   ```ts
   itemHistory: (id: Id) => [...catalogueKeys.item(id), "history"] as const,

   export function useItemHistory(id: Id) {
     return useQuery({ queryKey: catalogueKeys.itemHistory(id), queryFn: ({ signal }) => catalogueApi.itemHistory(id, signal) });
   }
   ```
4. **Use** it in a component. Export it from `index.ts` only if another feature or a page needs it.

For a **mutation**, use `useMutation` and, in `onSuccess`, update or invalidate the affected
query keys (see `useItemSaved` in `features/catalogue/hooks.ts`).

## 3. Recipe: add a new screen

Example: a "Suppliers" list at `/purchasing/suppliers`.

1. **Screen** `features/purchasing/screens/suppliers-screen.tsx` (`"use client"`), built from
   `PageHeader` + `Card` + `DataTable`. Copy the _structure_ of `items-list-screen.tsx`, not its
   markup.
2. **Export** it from `features/purchasing/index.ts`.
3. **Route** `app/(app)/purchasing/suppliers/page.tsx`:
   ```tsx
   import type { Metadata } from "next";
   import { Suspense } from "react";
   import { LoadingBlock } from "@/components/ui";
   import { SuppliersScreen } from "@/features/purchasing";

   export const metadata: Metadata = { title: "Suppliers" };

   export default function Page() {
     return (
       <Suspense fallback={<LoadingBlock />}>
         <SuppliersScreen />
       </Suspense>
     );
   }
   ```
   The `<Suspense>` is required only if the screen uses `useUrlState`/`useSearchParams`.
4. **Menu**: add one line to `components/layout/nav-config.ts` (with `permission` if restricted).
5. **Permission** (if new): add it to `features/auth/permissions.ts` matching the backend's
   `@PreAuthorize`, and wrap the screen body in `<RequirePermission>`.

Because the page lives under `app/(app)/`, it automatically gets the sign-in guard and app shell.

## 4. Recipe: add a form

1. **Schema** in `schemas.ts`, copying the backend's validation annotations:
   ```ts
   export const supplierSchema = z.object({
     name: z.string().trim().min(1, "Name is required").max(120, "At most 120 characters"),
     phone: z.string().trim().max(32),
   });
   export type SupplierValues = z.infer<typeof supplierSchema>;
   ```
   Numbers typed by users: `decimalString({ integer, fraction, sign })` from `lib/forms/decimal`.
2. **Form component**:
   ```tsx
   const form = useForm<SupplierValues>({
     resolver: zodResolver(supplierSchema),
     defaultValues: { name: "", phone: "" },
   });
   const create = useCreateSupplier();

   const onSubmit = form.handleSubmit((values) =>
     create.mutate(toSupplierRequest(values), {
       onSuccess: () => toast.success("Supplier added"),
       onError: (error) =>
         applyApiErrorToForm(error, form.setError, { SUPPLIER_NAME_TAKEN: "name" }),
     }),
   );

   <form onSubmit={onSubmit} noValidate>
     {create.error && <MutationError error={create.error} />}
     <FormField label="Name" error={form.formState.errors.name?.message} required>
       <Input {...form.register("name")} />
     </FormField>
     <Button type="submit" loading={create.isPending}>
       Save
     </Button>
   </form>;
   ```
3. **Watching values** (to show/hide fields): use `useWatch({ control: form.control, name })`,
   not `form.watch()` (the lint rule flags it; `useWatch` re-renders less).
4. **Read-only fields**: don't use `disabled` on registered inputs (they submit as `undefined`).
   Render the value as text instead.

## 5. Recipe: add a new feature module

When the backend gains a new module (POS, kitchen, purchasing…):

```
src/features/<name>/
  types.ts      mirror the backend DTOs/enums
  api.ts        endpoint functions
  hooks.ts      query keys + hooks
  schemas.ts    form schemas (if it has forms)
  components/   feature building blocks
  screens/      page bodies
  index.ts      public API: screens + anything other features may use
```

Then add routes under `app/(app)/<name>/` and menu entries. Respect the dependency rules
(architecture.md §9): a new feature may import `auth`, `catalogue`, `inventory` through their
`index.ts`; those must never import the new feature.

## 6. Recipe: add a reusable UI component

1. Ask: will at least two places use it? If not, keep it inside the feature.
2. Create `components/ui/<name>.tsx`. Generic props only, no data fetching, no feature imports.
   Accept `className` and merge it with `cn()`. Use design tokens only.
3. Accessibility: semantic element first (`button`, `label`, `dialog`), ARIA only when needed.
4. Export it from `components/ui/index.ts` and add a section to `docs/design-system.md`.
5. If it's data-aware (loading/error/paging) but still generic, put it in `components/data/`.

## 7. Conventions

| Topic                  | Convention                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| File names             | `kebab-case.tsx`; one main component per file, named in PascalCase                                                               |
| Client vs server       | Screens and interactive components start with `"use client"`. `page.tsx`/`layout.tsx` stay server components (they set metadata) |
| Imports                | Absolute `@/...`. Inside a feature, relative `../hooks` is fine. Other features only via `@/features/<name>`                     |
| Types                  | No `any`. Backend shapes live in `types.ts` with the Java class named in a comment                                               |
| Comments               | Explain _why_, not what. Every non-obvious rule points to the backend class it mirrors                                           |
| Strings shown to users | Sentence case ("Record waste", not "Record Waste"); messages say what happened and what to do                                    |
| Dates                  | Backend sends UTC ISO strings; format only for display with `formatDateTime`                                                     |
| Quantities             | Display with `formatQuantity(value, unit)` / `formatDelta`; never `toFixed`                                                      |
| Cache updates          | After a mutation, invalidate by key factory (`catalogueKeys.items()`), not hand-written arrays                                   |
| Formatting             | Prettier (100 columns, Tailwind classes auto-sorted). Don't hand-format                                                          |

## 8. Testing

Tests use **Vitest** + **Testing Library** + **jsdom**. They sit next to the code as `*.test.ts(x)`.

```powershell
npm test                 # once
npm run test:watch       # watch mode
npx vitest run src/lib   # one folder
```

What is covered today (39 tests):

| File                                           | What it proves                                                                                                                                                          |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/api/client.test.ts`                       | URL/query building, CSRF fetch + header, stale-token retry (and no retry on real 403), ProblemDetail → `ApiError`, non-JSON 502, network errors, `Idempotency-Key`, 204 |
| `lib/forms/forms.test.ts`                      | Java → form path mapping, field and code error mapping, `decimalString` limits                                                                                          |
| `features/catalogue/rules.test.ts`             | Unit options per item, conversion candidates, item form cross-field rules and request mapping                                                                           |
| `features/auth/auth.test.ts`                   | Permission table, open-redirect protection for `?next=`                                                                                                                 |
| `hooks/use-idempotency-key.test.ts`            | Same payload → same key; changed payload or reset → new key                                                                                                             |
| `features/auth/components/login-form.test.tsx` | Validation, successful sign-in + redirect, 401 handling                                                                                                                 |

What to test when you add code:

- **Pure logic** (rules, mappers, schemas): plain unit tests, as many edge cases as the backend has.
- **Components with behaviour**: render with a `QueryClientProvider`, mock the feature's `api`
  object with `vi.spyOn`, and assert what the _user_ sees (`getByRole`, `getByLabelText`).
  See `login-form.test.tsx`.
- Don't test Tailwind classes or third-party libraries.

Next step (not done yet): Playwright end-to-end tests against a seeded backend for the critical
flows (sign in → transfer → stock levels).

## 9. When the backend changes

| Backend change                                | Frontend change                                                                           |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| New field in a response DTO                   | Add it to the matching interface in `types.ts`                                            |
| New/changed validation annotation             | Update the Zod schema in `schemas.ts`                                                     |
| New `@PreAuthorize` rule                      | Update `features/auth/permissions.ts`                                                     |
| New business error code                       | Map it to a field with `applyApiErrorToForm(..., { CODE: "field" })` if it belongs to one |
| New enum value (e.g. `OperationType.RECEIPT`) | Add to the `as const` array in `types.ts` and its label in `labels.ts`                    |
| New endpoint                                  | Recipe 2                                                                                  |

`npm run typecheck` then lists every place that needs attention.

## 10. Troubleshooting

| Symptom                                                                  | Cause / fix                                                                                                                                          |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every page shows "Couldn't verify your session: Cannot reach the server" | Backend isn't running or `BACKEND_URL` is wrong. Check `http://localhost:8080/actuator/health`.                                                      |
| Sign-in says "Invalid username or password" for a correct password       | The account may be deactivated (same message by design). Check in Staff or the DB.                                                                   |
| POST/PUT fail with 403 "Missing or invalid CSRF token"                   | Cookies blocked, or the app is opened via a different host than the API cookie (e.g. `127.0.0.1` vs `localhost`). Use one host consistently.         |
| Signed in, but redirected to /login right away                           | The backend's session cookie is `Secure` and you're on plain HTTP. Run the backend with the `local` profile (it sets `SESSION_COOKIE_SECURE=false`). |
| Port 3000 already in use                                                 | `npm run dev -- -p 3100`                                                                                                                             |
| Build error "useSearchParams() should be wrapped in a suspense boundary" | The page renders a screen using `useUrlState`; wrap it in `<Suspense>` in `page.tsx`.                                                                |
| Lint error "Calling setState synchronously within an effect"             | Derive the value during render or set it in the event handler (see `search-input.tsx`).                                                              |
| Changes to `next.config.ts` or `.env.local` not applied                  | Restart `npm run dev`.                                                                                                                               |
