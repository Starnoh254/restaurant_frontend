# Restaurant Frontend

The staff web app for the restaurant inventory, production and POS system. It runs on
**Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query** and
**React Hook Form + Zod**, and talks to the Spring Boot backend in `../restaurant-backend`.

| Area      | Screens                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Auth      | Sign in, sign out, my account / change password                                                          |
| Dashboard | Role-aware quick actions, low-stock alerts, recent movements                                             |
| Inventory | Stock levels, movements (ledger), transfer, waste, adjustment, operation detail + reversal, ledger check |
| Catalogue | Items (list, create, edit, activate/deactivate, unit conversions, stock locations), units                |
| Staff     | List, add staff member, edit roles, activate/deactivate                                                  |

---

## Quick start

Prerequisites: **Node.js 20.9+** (developed on Node 24) and the backend running on
`http://localhost:8080` (see `../restaurant-backend/docs/running-and-testing.md`).

```powershell
cd restaurant-frontend
npm install
Copy-Item .env.example .env.local   # only needed if the backend is NOT on localhost:8080
npm run dev                          # http://localhost:3000
```

Sign in with a staff account from the backend (the bootstrap ADMIN on a fresh system).

> Port 3000 busy? `npm run dev -- -p 3100`

## Scripts

| Command              | What it does                                                 |
| -------------------- | ------------------------------------------------------------ |
| `npm run dev`        | Development server with hot reload                           |
| `npm run build`      | Production build (also type-checks)                          |
| `npm start`          | Serve the production build                                   |
| `npm test`           | Run unit + component tests once (Vitest)                     |
| `npm run test:watch` | Tests in watch mode while you code                           |
| `npm run typecheck`  | TypeScript only                                              |
| `npm run lint`       | ESLint (Next.js + React Hooks rules)                         |
| `npm run format`     | Format everything with Prettier (sorts Tailwind classes too) |
| `npm run check`      | typecheck + lint + test: run before every commit             |

## Configuration

| Variable      | Default                 | Meaning                                               |
| ------------- | ----------------------- | ----------------------------------------------------- |
| `BACKEND_URL` | `http://localhost:8080` | Where Next.js forwards `/api/v1/*`. Server-side only. |

## Documentation

**Using the app?** Read **[docs/user-guide.md](docs/user-guide.md)**: signing in, roles, and every screen step by step.

For developers, read these in order:

1. **[docs/architecture.md](docs/architecture.md)**: how the app works: the request path, sessions
   and CSRF, data fetching, folder structure and the rules that keep modules independent.
2. **[docs/design-system.md](docs/design-system.md)**: the design tokens and every reusable UI
   component, with examples.
3. **[docs/development-guide.md](docs/development-guide.md)**: step-by-step recipes (add a screen,
   an endpoint, a form), conventions, testing and troubleshooting.

## Folder map (short version)

```
src/
  app/            Routes only: URLs, layouts, page titles. Thin.
  features/       One folder per business area: auth, catalogue, inventory, staff, dashboard
  components/ui   Generic design-system components (Button, Card, Dialog, FormField...)
  components/data Data-aware generic components (DataTable, QueryError, SearchInput)
  components/layout  The app shell: sidebar, mobile drawer, user menu
  lib/            Framework-free helpers: API client, errors, formatting, form helpers
  hooks/          Generic React hooks (URL state, debouncing, idempotency keys)
  proxy.ts        Redirects signed-out visitors to /login before a page renders
```
