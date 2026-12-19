# ArchProof frontend review

The Nuxt app starts in a populated simulation. The seed includes four local projects and 38 verification runs. A full reload restores fixture data. Theme, sidebar and saved preferences persist in cookies. The [integration notes](INTEGRATION.md) cover the typed gateway, proposed Spring Boot resources, reset behavior and test scenarios.

## Screens and workflows

| Workspace         | What to try                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview          | Filter by project, select a finding to inspect its evidence or expand By Guardian to open matching reports.                                         |
| Projects          | Register local paths, adjust default Guardians and inspect historical snapshots.                                                                    |
| Verification runs | Filter by lifecycle and outcome independently, review execution settings, run, cancel and rerun.                                                    |
| Reports           | Open a dependency edge, inspect a permission decision, expand the event timeline or compare checkout captures. Export the filtered results to JSON. |
| Knowledge base    | Search ADRs and specifications, follow a chunk to its source and reindex while reading.                                                             |
| AI review         | Ask a question, follow the simulated read-only activity and open cited evidence. Cancel or revisit an investigation.                                |
| FirstRun          | Try a synthetic account and action budget, then inspect each proposed action, execution and assertion.                                              |
| Settings          | Switch themes, collapse navigation and configure simulated providers, timeout and retention preferences.                                            |

## Visual review

The [design guide](DESIGN.md) describes the Graphite and Steel Blue tokens, Geist and IBM Plex Mono typography, breakpoints and motion. Shared Vue components cover navigation, headings, dialogs, filtering, project selection, pagination, statuses, run history, finding selection and evidence. Native controls provide keyboard semantics.

The review covered desktop and mobile in both themes plus tablet run inspection. Completion bars use steel blue even when a run has failures. On phones, the evidence preview follows the findings list. The tablet progress layout pairs Guardians across two rows. Selected text in dark mode uses a lighter steel token after the original combination measured 4.23 to 1.

| Screen             | Desktop                                                                                                                                                                 | Mobile                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview           | [Light](tests/visual.spec.mjs-snapshots/Light-desktop-overview-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-desktop-overview-chromium-win32.png)   | [Light](tests/visual.spec.mjs-snapshots/Light-mobile-overview-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-mobile-overview-chromium-win32.png)   |
| Run details        | [Light](tests/visual.spec.mjs-snapshots/Light-desktop-runs-1285-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-desktop-runs-1285-chromium-win32.png) | [Light](tests/visual.spec.mjs-snapshots/Light-mobile-runs-1285-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-mobile-runs-1285-chromium-win32.png) |
| Evidence inspector | [Light](tests/visual.spec.mjs-snapshots/Light-desktop-reports-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-desktop-reports-chromium-win32.png)     | [Light](tests/visual.spec.mjs-snapshots/Light-mobile-reports-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-mobile-reports-chromium-win32.png)     |
| FirstRun           | [Light](tests/visual.spec.mjs-snapshots/Light-desktop-firstrun-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-desktop-firstrun-chromium-win32.png)   | [Light](tests/visual.spec.mjs-snapshots/Light-mobile-firstrun-chromium-win32.png) · [Dark](tests/visual.spec.mjs-snapshots/Dark-mobile-firstrun-chromium-win32.png)   |

Additional evidence views include the [permission matrix](tests/visual.spec.mjs-snapshots/SEC-12-chromium-win32.png), [event sequence](tests/visual.spec.mjs-snapshots/FLOW-8-chromium-win32.png) and [checkout comparison](tests/visual.spec.mjs-snapshots/UX-43-chromium-win32.png).

## Overview redesign

The production rerun passed all 20 tests in the Overview, metrics and visual suites. Chromium, Firefox and WebKit exercised both themes at eight viewport sizes from 320×720 through 1920×1080. The tests checked keyboard selection, summary geometry, overflow, filtered reports and mobile evidence links. Axe found no violations with the Guardian breakdown expanded at 320 and 1440 pixels under the selected WCAG tags. All 50 Chromium screenshot comparisons passed after review and replacement of the four Overview baselines.

The seed reports 175 passes out of 305 checks (57.4%), 67 failures, 21 warnings, 21 skipped and 21 inconclusive. Four latest findings remain across project and rule histories. The tests also cover an empty project, an all-pass project and partial results.

Chromium recorded 0.000219 CLS. The longest sampled interaction was 72 ms in Chromium, 40 ms in Firefox and 32 ms in WebKit. An earlier Chromium sample reached 4,424 ms with concurrent screenshot work. These local timings vary with machine load.

## Initial frontend verification

The initial Windows run before the Overview redesign used Playwright 1.66.0 and one worker against a local production build. All 44 tests passed in 5.4 minutes, with zero failures and zero skips. Five Chromium visual tests covered 50 manually reviewed screenshots. The remaining 13 tests ran on each of three engines. Separate development checks passed in Chromium for project management, dark contrast and drawer interruption, index errors and provider outage, and the stability scenario.

| Browser  | Passed |    LCP | Longest recorded interaction |         CLS | Sampled frames |
| -------- | -----: | -----: | ---------------------------: | ----------: | -------------: |
| Chromium |     18 | 216 ms |                        48 ms |    0.000104 |            193 |
| Firefox  |     13 | 563 ms |                        48 ms | Unavailable |            336 |
| WebKit   |     13 | 564 ms |                        88 ms | Unavailable |            227 |

The cold-load scenario delayed font requests by 250 ms and checked initial dark appearance, filtering, pagination, inspection, dialogs and reindexing. No sampled frame with a page heading had the wrong theme or background. Persistent header and reader bounding boxes stayed stable in the tested updates. The execution test checked the Logs control across simulated progress. Firefox and WebKit did not expose layout-shift entries. The interaction sample is the longest observed event with an interaction ID. An earlier parallel run recorded 576 ms in Firefox and browser timeouts. The table uses the final isolated results. These samples cannot establish field INP.

Each browser exercised 11 routes at 320×720, 375×812, 390×844, 768×1024, 1024×768, 1280×800, 1440×900 and 1920×1080. The checks found no document overflow, off-screen right edges on the tested controls, hydration warnings or console errors. Axe reported no violations under the selected WCAG tags on the tested routes and interactive states. Keyboard tests covered drawer focus containment, restoration, Escape, evidence selection, reduced motion and repeated interactions.

The production build succeeded. Repository-wide JavaScript lint stopped on four unused variables in .github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs. The repository-wide formatting check flagged 32 files outside apps/web. These existing files were left untouched.

## Limits

All verification, indexing, investigation and journey events are simulated. Questions select a finding-based fixture response. No files are scanned and no AI service is contacted. Evidence retention and size settings are saved preferences. Enforcement belongs to the backend. The HTTP adapter intentionally returns an unavailable error until implemented.

Screenshot baselines target Windows Chromium. Browser checks sample specific states and frames. Automated axe scans and keyboard tests do not establish comprehensive WCAG conformance. The performance samples describe local fixture runs and cannot establish field Core Web Vitals or guarantee flicker-free rendering on other devices.
