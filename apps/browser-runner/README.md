# Browser Runner (reserved)

Playwright is included as a future verification dependency; **no browser test or agentic executor exists yet**. `playwright.config.ts` is only a starting configuration.

Planned capabilities:

- **Deterministic Experience Guardian:** approved Playwright journeys, axe accessibility scans, viewport checks, and visual baselines.
- **FirstRun Guardian (v0.2):** a restricted action/observation adapter used by a bounded Java agent to explore a developer-approved onboarding goal. This is **not** a general-purpose browser agent.

The FirstRun adapter will accept a typed allowlist of actions and a restricted origin; it must reject arbitrary JavaScript, downloads, external navigation, and dangerous operations. It will produce a redacted action timeline and structured evidence, while a separate deterministic evaluator decides whether the approved task was completed.

Scaffold locations: `src/firstrun/` and `tests/firstrun/`. See `docs/contract.md` and `docs/implementation-plan.md` in the repository root for requirements and tasks.
