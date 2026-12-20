# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Repository map

- `apps/web` — Nuxt 4 frontend (`@archproof/web`). Design and product context lives in
  `apps/web/DESIGN.md`, `PRODUCT.md`, `VERIFICATION.md`, `INTEGRATION.md`; read the relevant one
  before UI work.
- `apps/api` — Spring Boot (Maven) backend.
- `apps/browser-runner` — Playwright-based runner (`@archproof/browser-runner`).
- `packages/nuxt-analyzer` — analyzer package.
- `docs/` — architecture, tasks, AI model notes. `specs/` — specifications.

Key commands (run from the repo root):

| Task               | Command                                                      |
| ------------------ | ------------------------------------------------------------ |
| Web dev server     | `npm run dev:web`                                            |
| Web build          | `npm run build:web`                                          |
| Web typecheck      | `npm run typecheck --workspace @archproof/web`               |
| Web e2e tests      | `npm run test:e2e --workspace @archproof/web -- --workers=2` |
| API tests          | `npm run test:api`                                           |
| Format check / fix | `npm run format:check` / `npm run format`                    |
| All lint           | `npm run lint`                                               |
| Full check         | `npm run check`                                              |

## Playwright: max 2 workers

- Never run Playwright with more than **2 workers**. Always pass `--workers=2` (or fewer) when the
  config does not already pin it to ≤ 2. `apps/web/playwright.config.ts` pins `workers: 1`; keep
  it at 1 or 2. `apps/browser-runner/playwright.config.ts` pins `workers: 2`.
- Do not raise `workers` above 2 in any config, and do not use `fullyParallel` to get around it.
- The same limit applies to browser automation in general: at most 2 concurrent Playwright MCP
  browser sessions or browser-driving subagents at a time.
- `apps/web` e2e tests run against the built server (`node .output/server/index.mjs`) by default:
  build first, or set `DEV_TEST=1` to target `npm run dev:web` on port 3000.

## E2E testing policy

CI (`.github/workflows/quality.yml`) does **not** run Playwright, so the full suite runs only when
it is run locally. Scale the run to the change:

- **While iterating:** run only the spec file(s) covering the change, Chromium only. Narrow further
  with `--grep` when useful. Example:
  `npm run test:e2e --workspace @archproof/web -- tests/runs.spec.mjs --project=chromium`.
  Rough mapping in `apps/web/tests/`:
  - runs list (`pages/runs/`, `RunTable`, `RunActions`, `HoverTip`, `runs.css`) → `runs.spec.mjs`
  - overview (`pages/index.vue`, `WorkspaceOverview`, `FindingList`) → `overview.spec.mjs`
  - project dropdown and filters (`ProjectSelect`, `FilterSelect`, `dropdowns.css`, reports
    filters) → `dropdowns.spec.mjs`
  - projects, run execution/evidence, knowledge, review, reports, settings/preferences, drawer,
    routes, accessibility (`ProjectEditor`, `RunResult`, `EvidenceView`, `usePreferences`,
    `useSimulation`, `workspace.css`) → `workspace.spec.mjs` (large: narrow with `--grep`)
  - app chrome: theme, global filters, navigation, live execution → `metrics.spec.mjs`
  - If unsure which spec covers a file, grep the specs for the page route or visible text.
- **Changes that reach many pages** (shared CSS, `layouts/`, `app.vue`, `domain.ts`, composables,
  design tokens, shared components like `PageHead`, `PageNav`, `ModalBox`, `AppFooter`): also run
  `visual.spec.mjs` (Chromium), whose screenshot snapshots are the only check for layout/style
  breaks on untouched pages.
- **Before a push, or when the user asks for a full check:** run the whole web suite across all 3
  browsers (still ≤ 2 workers).
- **Snapshots:** use `--update-snapshots` only after a deliberate visual change, and list the
  changed snapshot images for the user to review. Never update snapshots just to make a failing
  test pass.
- Always report which specs and browsers were run, so it is clear what was and was not verified.

## Commit rules

- Commit only when the user asks. Do not commit on your own initiative.
- Use Conventional Commits with a scope, matching existing history:
  `feat(web): ...`, `fix(api): ...`, `chore(browser-runner): ...`, `docs: ...`, `refactor(analyzer): ...`.
  Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `chore`, `build`, `ci`.
  Subject in imperative mood, lowercase, no trailing period, ≤ 72 characters. Add a body when the
  why is not obvious.
- Keep commits focused: one logical change per commit. Do not mix formatting churn with behavior
  changes.
- The Husky pre-commit hook runs `lint-staged` in **check-only** mode (Prettier `--check` + ESLint
  with `--max-warnings=0`; Maven validate for Java). It never auto-fixes. If it fails, run
  `npm run format` and fix lint errors, re-stage, and commit again.
- Never bypass hooks (`--no-verify`) or amend/rewrite published commits unless the user explicitly
  asks.
- Stage files explicitly by path; do not `git add -A` blindly. Never commit `.env`, secrets,
  `node_modules`, build output (`.output`, `.nuxt`, `target`), or Playwright artifacts
  (`test-results`, `playwright-report`).
- Before committing, run the checks relevant to what changed (lint/typecheck/tests) and report
  any failures honestly.

## Push rules

- Push only when the user asks. A request to commit is not a request to push.
- Remote is `origin` (GitHub). Before pushing, confirm the branch and that every CI step passes
  locally (see CI below; `npm run check` alone is not enough). If the push includes `apps/web` changes, also run the
  full web e2e suite (see E2E testing policy), since CI does not.
- Never force-push (`--force` / `--force-with-lease`) to `main`. On other branches only with the
  user's explicit OK.
- For larger features, prefer a feature branch (`feat/<topic>`, `fix/<topic>`) and a pull request
  over pushing straight to `main`; ask the user which they want if unclear.

## CI (GitHub Actions)

CI is `.github/workflows/quality.yml`. Treat it as the source of truth for what must pass, and
catch failures locally before they reach GitHub.

- **Before pushing, run every step CI runs, not just `npm run check`.** Read the workflow and
  mirror its `run:` steps. `npm run check` is a subset: today CI also runs `npm run build:web`
  and `mvn -B -f apps/api/pom.xml verify` (`npm run check` only runs `mvn validate`). If the
  workflow changes, re-read it instead of relying on this list.
- **Check the whole repo, not only staged files.** The pre-commit hook checks only staged files,
  but CI checks everything (for example, `prettier . --check`). Files that were never staged, new
  generated output or docs can still fail CI. Run the repo-wide commands.
- **Generated or third-party files** (diagrams, exported SVGs, vendored code, build output) belong
  in `.prettierignore` / ESLint ignores, not in format churn. When adding such files, update the
  ignore lists in the same change.
- **After every push, check the run:** find it with
  `gh run list --workflow quality.yml --commit <full-sha>`, wait with
  `gh run watch <id> --exit-status`, then report the result to the user. On failure, read
  `gh run view <id> --log-failed`, find the root cause, fix it, and re-check. Never call a push
  done while its run is red or still in progress.
- **Read the warnings too, not only failures:** scan the run log for `##[warning]` annotations
  (deprecated actions or runtimes, deprecated packages) and tell the user about them before they
  turn into failures.
- **Editing the workflow itself:** pin actions to a major version (`@v7`), check the release
  notes for breaking changes before bumping a major, and keep the runtime versions (`node-version`,
  `java-version`) consistent with what the project uses locally. Since a workflow change can only
  be fully verified on GitHub, watch the first run after it.
- **When a previous run failed,** check whether a later commit already fixed it
  (`gh run list --limit 5`) before changing anything.

## Skills to use

Pick the skill that fits the task; invoke it before starting the work.

- **UI design, redesign, critique, polish, animation, design system** (`apps/web` pages,
  components, layouts, `DESIGN.md`): use **`impeccable`**. Use it especially for whole-page or
  whole-flow work, design reviews, and final polish passes.
- **Component-level UI/UX decisions, accessibility, color/typography/spacing, charts, stack-specific
  implementation details**: use **`ui-ux-pro-max:ui-ux-pro-max`** (and
  `ui-ux-pro-max:design-system` for tokens, `ui-ux-pro-max:ui-styling` for styling questions).
- Both are fine to combine: `impeccable` for direction and review, `ui-ux-pro-max` for concrete
  guidelines while implementing. Always stay consistent with `apps/web/DESIGN.md`.
- **Bugs / failing tests**: `superpowers:systematic-debugging`.
- **New features / behavior changes**: `superpowers:brainstorming` first, then
  `superpowers:writing-plans` for multi-step work.
- **Before claiming done or committing**: `superpowers:verification-before-completion`.
- **Architecture / flow diagrams**: `archify`; explaining a PR or diff visually: `archify-pr`.
- **Charts and data visualization**: `dataviz`.

## General conventions

- Follow `.editorconfig` and `.prettierrc.json`; code must pass `npm run check`.
- Match existing patterns in the surrounding code before introducing new ones.
- Keep changes scoped to the request; mention unrelated issues instead of fixing them silently.
