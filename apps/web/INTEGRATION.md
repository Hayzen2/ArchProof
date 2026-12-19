# ArchProof web

Run `npm ci` at the repository root with Node 22.12 or newer. Use `npm run dev:web` for local development. The Nuxt app serves the console. No API, target process or provider is needed. Opening a seeded active run starts its simulated clock.

## State and scope

Pages call the workspace Pinia store and useSimulation composable. The store resolves a Gateway from Nuxt public runtime configuration. See app/domain.ts, app/services/contract.ts, fixtures.ts and mock.ts. The seed is per workspace and safe for SSR. Appearance, sidebar and settings use first-party cookies. Project paths, reports, investigations and new runs live in memory until a full reload or Settings reset. The initial active runs are fixed examples. Newly started runs advance every three seconds. Run snapshots retain project details after removal.

Use Atlas Commerce for all evidence types, Ledger API for disabled AI and Northwind Sandbox for an empty index. Set a documentation path to `missing` to simulate an index failure. Select Unavailable in Settings to simulate provider outages. Set a three-second verification timeout to see execution failure. For FirstRun use the synthetic owner, restricted viewer, short budget or invitation goal to exercise the four outcomes.

The project brief moves the planned later milestones into the frontend simulation. The separate artifact store in system-architecture.mmd is outside this scope. Neither docs/contract.md nor docs/implementation-plan.md was present during implementation. The following resource names and payloads are frontend proposals.

## Proposed Spring Boot boundary

| Request under /api                                                         | Payload and result                                                                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET /projects, POST /projects, PATCH /projects/{id}, DELETE /projects/{id} | Project configuration including local paths, enabled Guardians and AI preference. Validate paths and ownership server-side. Return project or 204.          |
| POST /runs                                                                 | Project ID, check IDs, timeout and capture settings. Return 202 with server run ID, lifecycle, policy hash and immutable snapshot ID.                       |
| GET /runs, GET /runs/{id}, POST /runs/{id}/cancel                          | Paged summaries and ordered check events. Return timestamps in UTC and durations in seconds. Reconcile cancellation with the latest version.                |
| GET /reports, GET /runs/{id}/checks/{rule}/evidence                        | Filter by project, run, rule, severity, outcome and Guardian. Return typed dependency, permission, sequence or screenshot evidence. Support bounded export. |
| GET /projects/{id}/documents, POST /projects/{id}/index                    | Source references, chunks, snapshot and embedding metadata. Return job ID and indexing status.                                                              |
| POST /investigations, POST /journeys                                       | Send approved context IDs, question or synthetic account alias, goal ID and budget. Return bounded job IDs.                                                 |
| GET /jobs/{id}, POST /jobs/{id}/cancel                                     | Ordered observable tool events, references, browser actions, assertion result or cancellation acknowledgement.                                              |
| GET /preferences, PUT /preferences                                         | Nonsecret model identifiers, retention limits and defaults. Keep provider credentials exclusively on the server.                                            |

Complete app/services/http.ts before setting NUXT_PUBLIC_DATA_MODE=http. It currently fails closed with 503. Replace seed initialization with Nuxt useAsyncData, adapt the synchronous simulation methods to asynchronous job reads and move scenario policy, redaction, pagination, provider calls and evidence acquisition to the Spring Boot boundary. Map server enums and timestamps at that boundary. Replace the example evidence render inputs with server evidence DTOs. Correlate results with project, snapshot and job versions. Abort obsolete reads, discard older sequence numbers and never automatically replay write requests. Disable AI controls when capabilities are unavailable. Preserve the last valid response during refresh.

For errors return a request ID, stable error code, safe message and optional field errors. Show 400/422 errors inline, 403 as denied, 404 as unavailable and 409 as a stale version requiring refresh. Respect Retry-After for 429 and retry transient reads with bounds. Failed transport, missing observers and missing baselines cannot establish a defect. Keep deterministic outcomes separate from AI interpretation and goal assertions.

## Verification

From the root run `npm run typecheck -w @archproof/web`, `npm run lint:web`, `npm run build:web` and `npm run test:e2e -w @archproof/web`. Install the web workspace's Playwright browsers first if absent. The browser-runner workspace has a different pinned version. For dev testing set DEV_TEST=1 with Nuxt already running. For a prestarted production server set EXTERNAL_SERVER=1 and TEST_URL. Use a fresh context per test.

The visual suite uses Chromium on Windows. Review candidate images in apps/web/.cache/review with CANDIDATES=1 before accepting individual files under tests/visual.spec.mjs-snapshots. The browser evidence fixtures in public are captured from self-contained examples by running `node tests/captures.mjs` inside apps/web. The lab metrics test samples supported PerformanceObserver entries and foreground frames. Its longest recorded interaction is a diagnostic proxy. It cannot certify field INP or the absence of all flicker.
