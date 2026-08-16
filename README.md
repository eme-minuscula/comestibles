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
Security rules live in [`firestore.rules`](./firestore.rules). Re-seed reference
data with `node scripts/seed-firestore.mjs` (needs the rules published first).

### App Check (reCAPTCHA v3)

App Check attests that requests come from the real app rather than a script
reusing the public Firebase config. It is wired up in
[`src/firebase/appCheck.ts`](./src/firebase/appCheck.ts) and initialised before
the Firestore client; it is skipped in mock/test mode, so unit tests and E2E
never touch the network.

The client is only half of the setup — the rest lives in two consoles and must
match, or tokens are generated but never verified:

1. **reCAPTCHA console** (<https://www.google.com/recaptcha/admin>) — the key
   must be type **reCAPTCHA v3** ("score based"), and its **allowed domains**
   must include `eme-minuscula.github.io`. Do _not_ add `localhost` to the
   production key; use a debug token instead (see below).
2. **Firebase console → App Check → Apps → web app** — the provider must be
   **reCAPTCHA v3**, registered with the **secret key of that same key pair**.
   A secret from a different key pair fails every exchange silently.
3. **Firebase console → App Check → APIs** — Cloud Firestore and Authentication
   start in _monitoring_ mode. Nothing is actually protected until they are
   switched to **Enforced**, which is safe to do once the metrics show verified
   requests.

**Verifying it works.** Load the deployed app and check the App Check
_Request metrics_ for Firestore: verified requests must be climbing. Locally,
`npm run dev` logs `[firebase] App Check token obtained` (or a warning naming
the likely cause) in the browser console — set `VITE_APPCHECK_DEBUG_TOKEN` in
`.env` first (Firebase console → App Check → Apps → Manage debug tokens).

A "the reCAPTCHA key you recently created isn't protecting your site" email from
Google means the key has received no verified traffic: usually nobody has loaded
the deployed app yet, the site key and the secret in Firebase belong to
different key pairs, or the domain is missing from the key.

## Deployment

Pushing to `main` runs the full CI pipeline and, if green, deploys to GitHub
Pages at `https://eme-minuscula.github.io/comestibles/`. Enable Pages once in the
repo settings (**Settings → Pages → Source: GitHub Actions**).

## License

[MIT](./LICENSE)
