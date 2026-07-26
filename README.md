# 🫒 Comestibles

Mobile/tablet-first web app that relays restaurant orders between the **dining
room** and the **kitchen** — waiters take orders on a phone, the kitchen manages
them on a tablet, and an admin area keeps the menu, tables and staff up to date.

Designed to be **calm and intuitive** (Notion-like), in **Catalan**, with an
olive-green & beige look — and to run at **zero cost** on free tiers.

> **Status:** Phases 0–4 complete and live. Realtime Firebase/Firestore backend,
> staff PIN login, the full waiter order flow, the kitchen display (advance / bump
> / "86"), and the admin CRUD for menu, tables and staff are all in. See the
> roadmap in [`CLAUDE.md`](./CLAUDE.md).

## Tech stack

React 18 · TypeScript (strict) · Vite 6 · Tailwind CSS · React Router ·
i18next · PWA (`vite-plugin-pwa`) · Vitest + Testing Library · Playwright ·
Firebase/Firestore (from Phase 1) · GitHub Actions → GitHub Pages.

## Getting started

Requires Node.js ≥ 20.

```bash
npm install
npm run dev
```

Open the printed local URL and sign in with a staff PIN.

By default `npm run dev` talks to the live Firebase project. To develop fully
offline against the deterministic in-memory backend (no network, seeded data),
run with the mock flag:

```bash
# PowerShell
$env:VITE_USE_MOCK='true'; npm run dev
```

**Seeded staff logins** (mock, and the initial Firestore seed):

| Name  | Role          | PIN  |
| ----- | ------------- | ---- |
| Laia  | Cambrer/a     | 1111 |
| Pau   | Cambrer/a     | 2222 |
| Marta | Cuina         | 3333 |
| Jordi | Administració | 9999 |

Manage staff, menu and tables from the **Administració** screen; PINs are stored
only as salted SHA-256 hashes.

## Scripts

| Command             | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Start the dev server          |
| `npm run build`     | Typecheck + production build  |
| `npm run preview`   | Preview the production build  |
| `npm run test`      | Unit/component tests (Vitest) |
| `npm run test:e2e`  | End-to-end tests (Playwright) |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | TypeScript, no emit           |
| `npm run format`    | Format with Prettier          |

## Project structure

```
src/
  app/         Router, app shell, route guards (RequireAuth)
  auth/        Staff PIN auth: directory (mock/firestore), context, provider
  components/  Reusable UI primitives (Button, Card, Pill, Sheet, Field, …)
  data/        Backend-agnostic data layer (types, repository, mock, firestore, hooks)
  features/    One folder per role (auth, waiter, kitchen, admin, shared)
  firebase/    Firebase app init + public config
  i18n/        Catalan copy (ca.json) + setup
  lib/         Small helpers (cn, pin hashing, useNow)
e2e/           Playwright specs
scripts/       Firestore seed + connectivity check
.claude/       QA & code-review agents
.github/       CI/CD workflow
```

The UI talks only to the `DataRepository` interface and the `StaffDirectory`
interface, so the in-memory mock and the Firestore backend are interchangeable
without touching any screen. `createRepository()` / `createStaffDirectory()`
choose Firestore when configured, or the mock when `VITE_USE_MOCK=true`.

### Backend & security

Firestore access requires an (anonymous) signed-in device; the staff PIN is a
client-side identity selector layered on top (no paid Cloud Functions).
Security rules live in [`firestore.rules`](./firestore.rules). Recommended free
hardening before public use: enable **Firebase App Check**. Re-seed reference
data with `node scripts/seed-firestore.mjs` (needs the rules published first).

## Deployment

Pushing to `main` runs the full CI pipeline and, if green, deploys to GitHub
Pages at `https://eme-minuscula.github.io/comestibles/`. Enable Pages once in the
repo settings (**Settings → Pages → Source: GitHub Actions**).

## License

[MIT](./LICENSE)
