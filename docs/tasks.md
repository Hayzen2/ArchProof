# ArchProof — Implementation Tasks

**Status:** Planned; all tasks are initially unchecked.  
**Project type:** Personal project, no deadlines or estimated hours.  
**References:** [Contract](contract.md), [Implementation plan](implementation-plan.md), [Architecture](architecture.md), [AI model guide](AI-MODEL.MD).

## 1. Scope and task conventions

Build a local-first verification tool for a Spring Boot + Vue/Nuxt codebase. The user selects a local folder and configured checks, and ArchProof runs those checks against a controlled source snapshot and, when needed, a running target application. Start with a complete Architecture Guardian vertical slice; add the other Guardians and optional AI afterward.

- Use the existing `apps/api`, `apps/web`, `apps/browser-runner` and `packages/nuxt-analyzer` scaffold. Backend paths below are relative to `apps/api/src/main/java/dev/archproof/api/` unless otherwise stated.
- Project registration and check validation are internal backend responsibilities, not another service or a separate architecture box.
- PostgreSQL + pgvector is the only persistent database. Store bounded logs, screenshots and traces in PostgreSQL (`TEXT`, `JSONB`, `BYTEA` as appropriate), using separate evidence records and retention limits. Runner temporary files are permitted for execution and must be cleaned up; no dedicated artifact store or MongoDB.
- No Git change analysis, commit/branch/PR inspection, Git provider integrations, AI slop scoring, autonomous source editing or additional business microservices. Git and GitHub Actions remain development tooling only.
- AI is optional. Use direct Java HTTP clients, not Spring AI, LangChain or LangGraph. Do not require paid APIs.
- Check a task only when its implementation and relevant tests have been verified. Leave blocked or partially implemented tasks unchecked and record the reason in the task notes or issue tracker. Tasks are dependency-ordered, not time-boxed.
- Paths and types listed below are proposed implementation locations, not claims that files already exist. Preserve stable task IDs when splitting tasks; use suffixes such as `F03a` if needed.

**Documentation alignment:** The latest architecture decisions simplify project selection and move persistent evidence into PostgreSQL. Some older scaffold documents still describe a project registry box and restricted local artifact storage. Reconcile those documents in F00 before implementing persistence; this task list does not itself edit them.

## 2. Milestone 1 — Foundation and first runnable slice

**Goal:** Register a local codebase, validate its configuration, create a run and display its actual lifecycle. Establish a minimal shared execution/reporting contract before adding checkers.

**Primary locations:** `project/`, `analysis/`, `report/`, `apps/api/src/main/resources/`, `apps/web/app/`, `configs/archproof.example.yml`, `examples/appointment-demo/`.

- [ ] **F00 — Align the project documents and examples.** Update any obsolete artifact-store references to bounded PostgreSQL evidence, clarify the internal project registration responsibility, and confirm the scope exclusions above. Ensure README, contract, plan, architecture and configuration examples agree.
- [ ] **F01 — Verify the base development environment.** Install npm/Maven dependencies, start both applications, start PostgreSQL with Compose, and verify the existing formatting/lint scripts and pre-commit rejection. Commit the generated npm lockfile; do not commit secrets or generated dependencies.
- [ ] **F02 — Define the project configuration schema.** Version `archproof.yml`; specify backend/frontend/document subpaths, check IDs, enabled checks and resource limits. Reject unknown fields that could authorize arbitrary execution. Add valid and invalid policy fixtures.
- [ ] **F03 — Implement local codebase registration.** Accept a developer-selected local folder through the API; canonicalize the root and validate subpaths, existence, permissions and symlink containment. Reject unauthorized roots and traversal. No filesystem browser or remote cloning is required.
- [ ] **F04 — Define shared verification contracts.** Define `Project`, `SourceSnapshot`, `VerificationRun`, `StageExecution`, `Finding`, and `Evidence` DTOs; define a small Guardian interface, supported Guardian types and typed check inputs. Distinguish execution lifecycle from assertion status.
- [ ] **F05 — Implement controlled snapshot preparation.** Capture a bounded, consistent copy of selected source, configuration, tests and documents with a manifest/fingerprints; exclude secrets, generated files and escaped paths. Detect inconsistent preparation, record snapshot identity, and clean up temporary copies. No Git metadata.
- [ ] **F06 — Connect PostgreSQL and add versioned migrations.** Create only the initial tables needed for projects, policies, snapshots, runs, check executions, findings and evidence. Add foreign keys, indexes and bounded evidence fields; keep binary data out of ordinary report list queries. Verify migrations against a disposable PostgreSQL database.
- [ ] **F07 — Implement project and run REST APIs.** Support project registration/list/detail, configured or explicit approved check selection, run creation and run/result retrieval. Validate unknown IDs and reject invalid requests before any execution. Record omitted required checks as coverage gaps.
- [ ] **F08 — Implement a minimal Verification Orchestrator and Report Aggregator.** Wire one typed Guardian adapter through the run lifecycle; persist real stage results and evidence independently. Use fake adapters only in tests. An unimplemented or unexecuted check must never appear as passed.
- [ ] **F09 — Create the sample Spring Boot codebase.** Under `examples/appointment-demo/backend/`, create a minimal appointment controller/service/repository arrangement and test fixtures; include a known-good structure suitable for ArchUnit. Add the full database/event workflow in Milestone 3.
- [ ] **F10 — Create the sample Nuxt codebase and documentation.** Under `examples/appointment-demo/frontend/`, create a minimal booking form and module structure. Add sample ADRs, intended authorization behavior and workflow expectations under the demo's `docs/`.
- [ ] **F11 — Build the minimal Nuxt dashboard.** Add `/projects`, `/projects/[id]` and `/runs/[id]` pages, typed API calls, configured check selection, run status and basic findings/evidence UI. Handle loading, empty, error and incomplete states. No AI interface is required.
- [ ] **F12 — Test the foundation end to end.** Cover invalid roots, escaping symlinks, malformed configuration, unknown check IDs, snapshot consistency, migration success, real API responses and run/status persistence.

**Exit criteria:** A developer can select the demo's local directory, validate its configuration, request a run and inspect the recorded state through the dashboard. No fabricated check results.

## 3. Milestone 2 — Architecture Guardian

**Goal:** Deliver the first real verification feature from the local codebase through the report UI. No running target application or AI model is required for these checks.

**Depends on:** F02–F12. **Primary locations:** `architecture/`, `analysis/`, `report/`, `packages/nuxt-analyzer/src/`, demo source/tests, Nuxt run-detail page.

- [ ] **A01 — Prepare a restricted Java architecture adapter.** Import compiled classes from the controlled snapshot or compile them using an approved isolated build. Apply fixed commands, timeouts, resource limits and secret isolation before running target code. Treat compilation/class-loading failure as incomplete evidence.
- [ ] **A02 — Implement `ARCH-001`: controller-to-repository dependency rule.** Use ArchUnit and configured package/rule identifiers; support an associated ADR reference. Verify passing and failing class fixtures.
- [ ] **A03 — Normalize and persist Java architecture evidence.** Capture check/rule ID, affected class, dependency, source location when known, snapshot identity and actual status. Return results through the orchestrator and display them in the run-detail page.
- [ ] **A04 — Implement Java package/module cycle detection.** Configure applicable packages and capture the detected cycle. Mark unsupported or incomplete analysis honestly.
- [ ] **A05 — Implement the Nuxt AST import analyzer.** Parse supported TypeScript/JavaScript and Vue SFC imports using existing tooling; resolve supported aliases and report unresolved/dynamic/auto-import cases as limitations. Do not use substring matching or execute the target application's ESLint configuration on the host.
- [ ] **A06 — Implement Nuxt dependency rules.** Detect a client-side import from a server-only module and one additional configured module-boundary violation. Add positive and negative fixtures.
- [ ] **A07 — Integrate Nuxt findings with the backend.** Define typed adapter input/output, normalize status and source evidence, enforce process limits, and preserve partial results if one language adapter fails.
- [ ] **A08 — Complete the Architecture Guardian report.** Display rule IDs, evidence, ADR paths, source locations, selected checks and coverage. Show `SKIPPED`/`INCONCLUSIVE` where applicable; do not claim full framework coverage.
- [ ] **A09 — Demonstrate the first working vertical slice.** Run the known-good demo; seed a forbidden Java dependency and Nuxt import, verify `FAIL`, fix both, rerun and verify `PASS`. Confirm previous run results remain associated with their own snapshots.

**First functional product checkpoint:** F01–F12 plus A01–A03 are sufficient for a narrow Java-only demonstration. Finish A04–A09 to complete this milestone. No need to wait for RAG or the other Guardians.

**Exit criteria:** Real Java and Nuxt architecture violations are detected and reported with reproducible source evidence. Unsupported checks do not produce false passes.

## 4. Milestone 3 — Flow Guardian and Security Guardian

**Goal:** Verify backend feature behavior and authorization against a controlled target application/test environment.

**Depends on:** Foundation and shared execution contracts. **Primary locations:** `workflow/`, `security/`, `analysis/`, demo backend tests.

### Flow Guardian

- [ ] **W01 — Define the approved backend test manifest and runner protocol.** Resolve configured check IDs to fixed test entry points and typed parameters; reject raw shell strings and arbitrary test targets.
- [ ] **W02 — Implement bounded JUnit execution.** Use restricted execution, approved build/test commands, timeouts, cancellation and cleanup. Parse structured JUnit XML; distinguish assertion failure from infrastructure failure. Never expose unrestricted host Docker access to target code.
- [ ] **W03 — Add the appointment HTTP and database integration test.** Use synthetic data and disposable PostgreSQL Testcontainers infrastructure to assert the expected response and persisted appointment state.
- [ ] **W04 — Add RabbitMQ event verification.** Extend the sample flow to publish the expected appointment-created event; use a disposable broker and a correlated observation mechanism.
- [ ] **W05 — Distinguish missing events from failed observation.** A healthy observer with no matching event after the configured deadline may produce `FAIL`; missing instrumentation or a crashed observer produces `INCONCLUSIVE`.
- [ ] **W06 — Integrate Flow Guardian evidence.** Persist assertion results, correlation IDs and bounded/redacted logs in PostgreSQL, preserving completed checks on runner failure.
- [ ] **W07 — Demonstrate passing and failing workflows.** Seed a missing database write or event publication and verify the report; test observer outage separately.

### Security Guardian

- [ ] **S01 — Configure a protected endpoint and synthetic users/roles in the sample backend.** Document expected permissions; do not use production accounts.
- [ ] **S02 — Implement authorization regression tests.** Verify an unauthenticated request and a forbidden-role request are rejected; include a permitted-role control case.
- [ ] **S03 — Integrate Security Guardian results.** Reuse the approved backend runner, normalize assertion evidence and show endpoint/role context without storing credentials.
- [ ] **S04 — Test a seeded authorization regression.** Intentionally allow a forbidden role and confirm `FAIL`; restore the restriction and confirm `PASS`. Test runner errors and missing coverage separately.

**Exit criteria:** Flow and Security Guardians independently produce evidence-backed results, and a broken check or runner cannot erase completed results. Passing authorization checks do not imply comprehensive vulnerability coverage.

## 5. Milestone 4 — Experience Guardian

**Goal:** Test the running Nuxt application's UI using deterministic Playwright scenarios, accessibility checks and visual baselines.

**Depends on:** Foundation, shared reporting, and a runnable sample application. **Primary locations:** `experience/`, `apps/browser-runner/`, sample frontend, report UI.

- [ ] **E01 — Define approved browser scenarios and target lifecycle.** Use explicit local/staging origins, synthetic fixtures and a controlled application build/start procedure; ensure the running target corresponds to the tested snapshot. Restrict browser networking and isolate execution.
- [ ] **E02 — Implement the Playwright runner adapter.** Use typed scenario IDs, bounded execution and structured results; handle start failure, browser crash, cancellation and cleanup.
- [ ] **E03 — Add the appointment booking UI scenario.** Test form entry, submission and expected completion using stable locators and deterministic fixtures.
- [ ] **E04 — Add responsive checks.** Test 375 × 812 and 1440 × 900 viewports and measure horizontal document overflow. Preserve measured dimensions and affected view.
- [ ] **E05 — Add accessibility checks.** Integrate `@axe-core/playwright`; preserve rule IDs, affected elements and severity. Explain that automated checks cover only part of accessibility.
- [ ] **E06 — Add controlled screenshot comparisons.** Pin browser version, viewport, locale, time zone, fonts and test data as practical. Require an approved baseline; produce current/baseline/diff evidence without silently accepting changes.
- [ ] **E07 — Store browser evidence in PostgreSQL.** Persist redacted, size-capped screenshots/traces in `BYTEA`, and structured metadata/logs separately. Enforce retention, restrict evidence access, and delete temporary runner files. No persistent filesystem store.
- [ ] **E08 — Normalize Experience Guardian results and update the dashboard.** Distinguish failed UI assertions from unavailable application/browser or incomplete observations; display evidence on demand.
- [ ] **E09 — Demonstrate known UI defects.** Seed overflow, an unlabeled input and an intentional screenshot change; verify the expected findings and failure classifications.

**Exit criteria:** One real Nuxt user journey runs reliably and produces measurable interaction, responsive, accessibility and visual evidence.

## 6. Milestone 5 — Unified verification and hardening

**Goal:** Make all four deterministic Guardians usable together, without any AI dependency.

**Depends on:** Milestones 1–4. **Primary locations:** `analysis/`, `report/`, `project/`, `apps/web/app/`, database migrations, CI.

- [ ] **I01 — Complete run and stage lifecycle handling.** Persist selected checks, snapshot/config identity, timestamps, execution states and failure reasons. Protect against inconsistent concurrent updates and duplicate run requests as appropriate.
- [ ] **I02 — Implement full report aggregation.** Combine independent check results across four Guardians, calculate coverage, and distinguish required skipped/inconclusive checks from verified successes.
- [ ] **I03 — Add bounded concurrency, timeouts and cancellation.** Ensure local processes and test infrastructure are cleaned up; do not claim execution stopped if cleanup is unverified.
- [ ] **I04 — Harden the execution boundary.** Verify restricted workspaces, non-privileged execution, CPU/memory/time limits, controlled network access, no host secrets and no unsafe arbitrary commands. Apply these protections before any real target execution, not just at this milestone.
- [ ] **I05 — Harden PostgreSQL evidence storage.** Implement per-item/run caps, retention and cleanup, evidence retrieval authorization and redaction tests. Ensure ordinary report queries do not load binary payloads.
- [ ] **I06 — Complete dashboard report UX.** Add run history, status/Guardian filters, coverage, evidence detail and actionable errors. Keep partial and unavailable outcomes explicit.
- [ ] **I07 — Test independent failure and recovery scenarios.** Verify runner crash, timeout, cancellation, inconsistent snapshot, missing instrumentation, invalid check selection and incomplete coverage preserve accurate outcomes and existing evidence.
- [ ] **I08 — Validate a fresh-checkout demonstration.** Run all configured checks against the passing and seeded-failure sample; record actual test results, stage latency and environment assumptions. Run with AI disabled.
- [ ] **I09 — Finalize deterministic-core documentation and CI checks.** Document setup, approved test policies, demo procedure and known limitations. Preserve formatting, lint and build checks, and add automated tests where safe. Do not run arbitrary target code in unrestricted CI.

**Exit criteria:** An end-to-end deterministic product verifies the sample codebase, reports all four Guardians and remains fully useful without Ollama or any API key.

## 7. Milestone 6 — Custom Java RAG Engine

**Goal:** Retrieve relevant project documentation with verifiable source references. Generative AI is not required for retrieval.

**Depends on:** Snapshot identity, PostgreSQL and report contracts. **Primary locations:** `rag/ingestion/`, `rag/chunking/`, `rag/embedding/`, `rag/retrieval/`, `rag/context/`, migrations.

- [ ] **R01 — Implement approved Markdown ingestion.** Read only included documentation in the project snapshot; preserve path, headings and source locations. Treat document contents as untrusted data.
- [ ] **R02 — Implement heading-aware chunking.** Enforce bounded chunk sizes and stable content hashes; attach project, snapshot and chunk-version metadata.
- [ ] **R03 — Implement the Java embedding provider interface.** Start with configurable local Ollama HTTP integration; validate model availability, dimensions, response shape, timeouts and errors. No model is mandatory.
- [ ] **R04 — Add pgvector migrations and indexing.** Store actual embedding dimensions and model/version identity; keep incompatible model spaces separate and avoid hardcoded dimensions based on a model name.
- [ ] **R05 — Persist and maintain document chunks.** Handle updated/deleted documents, content-hash caching and re-embedding when the model changes. Never surface stale or cross-project content as current.
- [ ] **R06 — Implement semantic retrieval.** Filter by authorized project/snapshot/model and bound top-k results. Add PostgreSQL full-text/keyword fallback without an embedding provider.
- [ ] **R07 — Build bounded context and source references.** Assign stable source IDs and expose citation validation; ensure references resolve to actual retrieved source sections.
- [ ] **R08 — Evaluate retrieval quality.** Use known ADR questions, negative/cross-project cases and changed-document fixtures. Measure relevant retrieval and citation correctness; record actual results rather than claiming a universal best embedding model.

**Exit criteria:** A seeded architecture finding retrieves the correct supporting ADR from the same snapshot, and deterministic verification remains functional if embeddings are unavailable.

## 8. Milestone 7 — Bounded AI Review Agent

**Goal:** Add an optional genuinely agentic investigation loop that uses read-only tools and produces grounded explanations.

**Depends on:** Milestones 5–6. **Primary locations:** `agent/controller/`, `agent/tools/`, `agent/policy/`, `agent/audit/`, report/RAG read interfaces, Nuxt explanation panel.

- [ ] **AI01 — Implement optional AI configuration and Java model adapters.** Support local Ollama first and a provider-neutral interface for optional hosted models. Validate feature flags and model settings; keep API keys in environment variables. Default AI to disabled.
- [ ] **AI02 — Define typed read-only agent tools.** Expose project summary, selected checks, Guardian findings, bounded evidence and document search. Test suggestions may identify check IDs but cannot execute new tests.
- [ ] **AI03 — Enforce internal agent permissions.** Validate tool names, argument schemas, project/run access and source scope. Reject shell execution, source editing, policy modifications and instructions embedded in retrieved documents. No separate policy service is required.
- [ ] **AI04 — Implement the bounded agent loop.** Observe → select tool → validate → execute read-only lookup → append evidence → repeat/stop. Enforce step, context, time and concurrency budgets in Java, and handle provider outage or invalid tool arguments.
- [ ] **AI05 — Persist agent session and audit records.** Store bounded/redacted tool proposals, authorization decisions, source IDs and execution outcomes in PostgreSQL. Do not persist raw secrets or unnecessary model payloads.
- [ ] **AI06 — Generate source-grounded explanations.** Validate citation IDs, distinguish unsupported claims, and store advisory explanations separately from immutable deterministic findings.
- [ ] **AI07 — Add the optional Review Agent UI.** Let users request explanations for a stored run and inspect cited sources. Clearly display unavailable models, disabled AI and incomplete investigations without hiding existing results.
- [ ] **AI08 — Verify the agent and compare model candidates.** Test a multi-step investigation with at least two meaningful tool selections, forbidden actions, prompt injection, wrong citations, budget exhaustion and provider failure. Use `AI-MODEL.MD` to select models by task and hardware; benchmark tool correctness and latency.

**Exit criteria:** The agent performs a bounded multi-step evidence investigation, produces resolvable citations, rejects unauthorized tools and cannot change the underlying verification report.

## 9. Milestone 8 — FirstRun Guardian (optional extension)

**Goal:** Simulate a first-time-user journey with controlled browser actions and objectively evaluated completion. This is an extension of Experience Guardian, not a new microservice or real-user study.

**Depends on:** Experience Guardian, hardened execution, and working agent/model infrastructure. **Primary locations:** `agent/firstrun/`, `experience/firstrun/`, `apps/browser-runner/src/firstrun/`, `apps/browser-runner/tests/firstrun/`, `apps/web/app/components/firstrun/`.

- [ ] **FR01 — Define onboarding goal configuration.** Specify a developer-authored goal, initial page, synthetic fixture, approved origins/routes, allowed actions, action/time budgets and deterministic success assertion.
- [ ] **FR02 — Validate the goal and prepare an isolated browser session.** Restrict network access and origin changes, start with a fresh synthetic session, and ensure test-only data. Reject destructive operations, real accounts, arbitrary uploads/downloads and forbidden destinations.
- [ ] **FR03 — Implement sanitized browser observations.** Expose bounded accessibility/DOM snapshots and stable element references; redact sensitive data. Keep screenshot vision optional rather than mandatory.
- [ ] **FR04 — Implement restricted browser action tools.** Support `observe_page`, `click_element`, `fill_field`, `navigate_approved_route` and `stop` with typed arguments; no arbitrary JavaScript or shell execution.
- [ ] **FR05 — Enforce FirstRun-specific action permissions.** Validate every action in Java and again in the browser adapter, including redirects/origin constraints, element references and fixture values. Page text cannot grant permissions.
- [ ] **FR06 — Implement the FirstRun Agent Controller.** Reuse the optional model interface and bounded loop infrastructure, but keep browser tools separate from the read-only review tools. Handle model failure, repeated actions, budget exhaustion and cancellation.
- [ ] **FR07 — Implement deterministic goal evaluation.** Check the approved success condition independently of model claims, including before the first action where applicable. Distinguish `COMPLETED`, `NOT_COMPLETED`, `BLOCKED` and `INCONCLUSIVE` using actual evidence.
- [ ] **FR08 — Persist the journey and evidence.** Save ordered proposed/authorized/executed steps, observations, errors, policy denials and bounded screenshots in PostgreSQL; clean up the session.
- [ ] **FR09 — Build the FirstRun journey report.** Display completion status, step timeline, detours and potential friction. Keep AI recommendations separate from measured assertions and never present synthetic-agent results as real-human usability metrics.
- [ ] **FR10 — Test FirstRun acceptance cases.** Demonstrate a completed task, an undiscoverable control, unsafe origin/action denial, model/browser failure, false model success claim and action-budget exhaustion. Confirm standard Guardians remain unaffected.

**Exit criteria:** A simulated first-time user attempts an approved goal through safe browser actions, and the report independently verifies the result with inspectable evidence. No AI-generated usability score is required.

## 10. Definition of done and validation

For every completed task:

- Implement only the intended behavior; update affected documentation and configuration examples when contracts change.
- Add focused unit/integration tests and negative cases appropriate to the task. Preserve source and evidence identity, access restrictions and truthful result semantics.
- Run applicable tests and quality checks. Record failures, skips or environmental blockers rather than describing unexecuted checks as passing.
- Do not bypass the pre-commit hook or weaken isolation to obtain a passing demonstration.

Root quality commands (after installing dependencies):

```bash
npm run format
npm run format:check
npm run lint
npm run check
npm run build:web
npm run test:api
# After staging the intended files:
npm run precommit:check
```

Use `PASS`, `FAIL`, `WARNING`, `SKIPPED` and `INCONCLUSIVE` for check findings according to the contract. Run lifecycle states are separate: `QUEUED`, `RUNNING`, `COMPLETED`, `PARTIAL`, `FAILED`, `CANCELLED`. FirstRun has its own goal-result statuses.

## 11. What to work on now

Start with **F00 → F01 → F02 → F03**. Then implement the shared contracts, snapshot preparation, PostgreSQL integration, basic API/orchestrator/reporting and sample codebase. Implement **A01 → A02 → A03** to produce the first meaningful report in the dashboard.

Do not start RAG, model integration or FirstRun before the basic verification path is reliable. There is no deadline: use the milestone exit criteria to decide when to move forward.
