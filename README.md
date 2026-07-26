# 🫒 Comestibles

Mobile/tablet-first web app that relays restaurant orders between the **dining
room** and the **kitchen** — waiters take orders on a phone, the kitchen manages
them on a tablet, and an admin area keeps the menu, tables and staff up to date.

Designed to be **calm and intuitive** (Notion-like), in **Catalan**, with an
olive-green & beige look — and to run at **zero cost** on free tiers.

> **Status:** Phase 0 — foundation complete. The app runs against seeded in-memory
> data; the Firebase backend and full role flows land in the next phases. See the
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

Open the printed local URL. Pick a role on the home screen (Cambrer/a, Cuina,
Administració).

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
  app/         Router and app shell
  components/  Reusable UI primitives (Button, Card, Pill, ScreenHeader)
  data/        Backend-agnostic data layer (types, repository, mock, hooks)
  features/    One folder per role (home, waiter, kitchen, admin)
  i18n/        Catalan copy (ca.json) + setup
  lib/         Small helpers
e2e/           Playwright specs
.github/       CI/CD workflow
.claude/       QA & code-review agents
```

The UI talks only to the `DataRepository` interface, so the in-memory mock can be
swapped for Firestore without touching any screen.

## Deployment

Pushing to `main` runs the full CI pipeline and, if green, deploys to GitHub
Pages at `https://eme-minuscula.github.io/comestibles/`. Enable Pages once in the
repo settings (**Settings → Pages → Source: GitHub Actions**).

## License

[MIT](./LICENSE)
