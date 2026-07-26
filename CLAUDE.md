# Comestibles — Project guide & standards

Mobile/tablet-first web app that relays restaurant orders between **waiters** and
the **kitchen**, with an **admin** area for menu, tables and staff. Built to be
free to run and easy to use (Notion-like calm). This file is the shared contract
for everyone working on the repo, humans and agents alike.

## Product

- **Roles:** Waiter (phone, takes orders) · Kitchen (tablet KDS, manages orders)
  · Admin (menu / tables / staff).
- **Language:** Catalan. All copy lives in `src/i18n/ca.json` — never hard-code
  user-facing strings in components.
- **No billing/payments** in scope.
- **Login (Phase 1):** staff PIN on shared devices.

## Tech stack

- React 18 + TypeScript (strict) + Vite 6, Tailwind CSS, React Router.
- i18next / react-i18next for copy.
- PWA via `vite-plugin-pwa` (installable, offline app shell).
- **Backend:** Firebase / Firestore (free Spark plan) from Phase 1. Phase 0 uses
  an in-memory mock so the UI can be built and demoed without a backend.
- Tests: Vitest + React Testing Library (unit/component), Playwright (E2E).
- Hosting: GitHub Pages. CI/CD: GitHub Actions. **Everything must stay $0.**

## Commands

| Task             | Command                                              |
| ---------------- | ---------------------------------------------------- |
| Dev server       | `npm run dev`                                        |
| Typecheck        | `npm run typecheck`                                  |
| Lint             | `npm run lint`                                       |
| Format           | `npm run format` / check with `npm run format:check` |
| Unit tests       | `npm run test`                                       |
| E2E tests        | `npm run test:e2e`                                   |
| Production build | `npm run build`                                      |

CI runs lint → format:check → typecheck → unit tests → build → E2E on every push
and PR, and deploys `main` to GitHub Pages. **Do not merge red.**

## Architecture

- **Data layer is backend-agnostic.** UI depends only on the `DataRepository`
  interface (`src/data/repository.ts`) and the hooks in `src/data/hooks.ts`
  (`useTables`, `useMenu`, `useOrders`, `useRepository`). The concrete backend is
  chosen in `src/data/createRepository.ts`. Swapping the mock for Firestore must
  not require changes in any screen.
- **Domain types** live in `src/data/types.ts` and are storage-agnostic.
- **Feature folders** under `src/features/<role>/` hold screens; shared UI
  primitives live in `src/components/ui/`.
- **Design tokens** (olive green + beige) are CSS variables in `src/index.css`,
  surfaced through Tailwind semantic colours (`bg`, `surface`, `primary`, …).
  Use tokens, never raw hex, in components.
- Path alias `@/` → `src/`.

## Coding standards

- TypeScript strict; no `any`. Prefer precise types and exhaustive `switch`/maps.
- Components: small, focused, accessible. Semantic HTML, roles/labels, visible
  focus, ≥44px touch targets. Assume touch and small screens first.
- Keep copy in i18n; keep colours in tokens; keep data access behind the repo.
- Clean up subscriptions/timers in `useEffect`. Stable dependency arrays.
- Comment the **why**, not the what. Match the density of surrounding code.

## Security & privacy

- **Never commit secrets.** The Firebase _web_ config (apiKey, projectId, …) is
  public by design and may be committed / injected via `VITE_` env vars. A
  service-account JSON or admin key must **never** be in the repo.
- Enforce access with Firestore Security Rules; treat the client as untrusted.
- No personal data in URLs, query strings, or logs.

## Definition of done

A change is done only when: types pass, lint passes, unit + E2E tests are green,
the feature is verified working, and user-facing behaviour is documented where
needed. Prefer running the **qa-engineer** and **code-reviewer** agents before
opening a PR.

## Roadmap

- **Phase 0 (done):** scaffold, design system, i18n, routing, mock data layer,
  PWA, tests, CI/CD, agents. Role screens render seeded data.
- **Phase 1 (done):** Firebase/Firestore schema + rules + realtime; staff PIN auth.
- **Phase 2 (done):** Waiter order flow (take/send/add, statuses, bill/free table).
- **Phase 3 (done):** Kitchen KDS (advance, 86 items, bump).
- **Phase 4 (done):** Admin CRUD (menu, tables, staff).
- **Phase 5:** PWA polish, offline resilience, full E2E.
