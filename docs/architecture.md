# ArchProof — Software Architecture

**Version:** 0.4 — project-based verification, no Git/PR analysis  
**Updated:** 2026-11-22  
**Implementation status:** Base scaffold only; all verification and AI flows below are planned

## 1. Architectural style and scope

ArchProof is a **local-first Spring Boot modular monolith** with a **Nuxt 4/Vue 3 dashboard**, a separate **restricted Node/Playwright browser runner**, and **PostgreSQL + pgvector**. It verifies an **explicitly approved local project** by executing **developer-configured checks**. It does not compare Git revisions, resolve pull requests or infer tests from changed files.

A run's identity comes from **project ID + policy hash + controlled source/document snapshot ID**. This is not Git version history. Runner results are objective evidence. Custom Java RAG and agentic analysis are **optional**; the deterministic system works without any AI provider.

## 2. System architecture diagram

![ArchProof system architecture](images/archproof-architecture.png)

Editable diagram source: [`diagrams/system-architecture.mmd`](diagrams/system-architecture.mmd). Vector artwork: [`images/archproof-architecture.svg`](images/archproof-architecture.svg).

The image groups _logical modules and restricted execution contexts_, **not separate Spring Boot microservices**.

## 3. Component responsibilities

### Dashboard and Spring Boot core

| Component                               | Responsibility                                                                                                              |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Nuxt Dashboard**                      | Choose an approved project, select checks, launch runs, inspect evidence, optionally request AI explanation or FirstRun     |
| **REST API**                            | Validate requests, expose run/report data and invoke project/orchestration services                                         |
| **Project Registry & Policy Validator** | Approve canonical local roots, parse `archproof.yml`, validate test IDs, routes, fixtures and resource limits               |
| **Snapshot Manager**                    | Establish controlled source/config/document identity for one run; prevent stale/mixed-source evidence without requiring Git |
| **Verification Orchestrator**           | Select configured/explicitly approved checks, schedule restricted runners, record lifecycle and partial coverage            |
| **Report Aggregator**                   | Normalize independent test findings, evidence, statuses and coverage into a user-facing report                              |
| **Custom Java RAG Engine**              | Chunk selected Markdown, call embedding model, store/retrieve snapshot-scoped vectors and validate source citations         |
| **Bounded AI Review Agent**             | Iteratively inspect stored project summary, test findings and cited documents through read-only tools                       |
| **FirstRun Agent Controller**           | Later: choose restricted browser actions to attempt an approved synthetic onboarding goal                                   |
| **Tool Policy & Audit**                 | Enforce typed tool allowlists, origin restrictions, execution budgets and audit records                                     |
| **AI Provider Adapter**                 | Optional local Ollama or approved hosted LLM/embedding HTTP API                                                             |

### Isolated verification environment

| Adapter                      | Responsibility                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Architecture Guardian**    | ArchUnit Java dependencies and AST-aware Nuxt/ESLint import rules                                       |
| **Flow Guardian**            | JUnit 5/Testcontainers HTTP, database and RabbitMQ assertions                                           |
| **Security Guardian**        | Approved Spring Security access/role regression tests                                                   |
| **Experience Guardian**      | Deterministic Playwright browser journeys, axe-core, responsiveness and screenshot baselines            |
| **FirstRun Browser Adapter** | Later: restricted action/observation API; same Playwright infrastructure but not a fixed UI test script |

### External inputs and storage

| Component                       | Responsibility                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Approved local project**      | Source code, approved test manifest, ADRs/specifications and sample fixtures under authorized paths |
| **Isolated target application** | Running Spring Boot + Nuxt sample used by approved flow/security/browser tests                      |
| **PostgreSQL + pgvector**       | Projects, policies, snapshot metadata, run findings, embeddings, cited chunks and audit records     |
| **Artifact store**              | Restricted local directory for capped/redacted JUnit results, traces, screenshots and diff images   |
| **Optional AI provider**        | Language/embedding inference; absent by default and not a source of verification authority          |

## 4. Primary verification flow

![ArchProof verification flow](images/verification-flow.png)

Editable source: [`diagrams/verification-flow.dot`](diagrams/verification-flow.dot).

```mermaid
flowchart TD
    DEV[Developer selects approved project] --> POLICY[Validate project policy and selected check IDs]
    POLICY --> SNAP[Capture consistent source, config and document snapshot]
    SNAP --> ORCH[Verification Orchestrator]
    ORCH --> ARCH[Architecture Guardian]
    ORCH --> FLOW[Flow Guardian]
    ORCH --> SEC[Security Guardian]
    ORCH --> UI[Experience Guardian]
    ARCH --> REPORT[Unified report and evidence]
    FLOW --> REPORT
    SEC --> REPORT
    UI --> REPORT
    REPORT --> SHOW[Show results in Nuxt dashboard]
    REPORT --> QUESTION{Optional AI explanation?}
    QUESTION -->|No| SHOW
    QUESTION -->|Yes| RAG[Retrieve snapshot-matched ADRs]
    RAG --> AGENT[Bounded read-only AI investigation]
    AGENT --> SHOW
```

**The orchestrator does not choose tests from a Git diff.** It runs the project's explicitly configured checks or a developer-selected approved subset. Every skipped or unsupported required check is visible. The test adapters operate against a **consistent run snapshot**, not a copy of arbitrary instructions from documentation.

## 5. FirstRun Guardian flow (planned extension)

```mermaid
flowchart TD
    GOAL[Developer approves synthetic onboarding goal] --> VALIDATE[Validate origin, fixture, allowed actions and budgets]
    VALIDATE --> SESSION[Start restricted Playwright session]
    SESSION --> OBS[Capture sanitized accessibility observation]
    OBS --> AGENT[FirstRun Agent proposes one next action]
    AGENT --> POLICY{Java tool policy and browser action checks}
    POLICY -->|Denied| BLOCK[Audit denial and stop/blocked]
    POLICY -->|Allowed| EXEC[Execute allowlisted browser action]
    EXEC --> EVIDENCE[Store sanitized observation and action result]
    EVIDENCE --> SUCCESS{Deterministic goal assertion passed?}
    SUCCESS -->|Yes| COMPLETE[COMPLETED]
    SUCCESS -->|No, budget remains| OBS
    SUCCESS -->|No, budget spent| INCOMPLETE[NOT_COMPLETED or INCONCLUSIVE]
    COMPLETE --> JR[FirstRun journey report]
    INCOMPLETE --> JR
    BLOCK --> JR
```

FirstRun shares infrastructure with Experience Guardian but has **distinct browser tool permissions**. The LLM cannot assert task success, use arbitrary JavaScript, browse unapproved sites or modify source. The goal evaluator checks objective evidence. Its friction observations describe only a **synthetic agent**, not real-user usability.

## 6. Logical module boundaries

One Spring Boot application contains `project`, `analysis`, `architecture`, `workflow`, `security`, `experience`, `rag`, `agent` and `report` packages. `apps/browser-runner` and `packages/nuxt-analyzer` are Node workspaces/approved execution adapters. `agent/firstrun` and `experience/firstrun` remain separate logical capabilities with a shared policy engine.

- `project`: Approved canonical paths, policy schema and project metadata; source snapshot manifests.
- `analysis`: Requested check selection, bounded orchestration, cancellation and run lifecycle.
- `architecture`, `workflow`, `security`, `experience`: Normalize specialized deterministic runner evidence.
- `rag`: Approved document ingest, embedding, retrieval and citations scoped to project snapshot.
- `agent`: Optional read-only tool loop, model adapter, policy/audit and future FirstRun action controller.
- `report`: Normalized findings, coverage, snapshot provenance, persistence and artifact links.

**Removed entirely:** `apps/api/.../git/` and any Git provider adapter, scope resolver or PR handler. Git remains a normal developer version-control tool for ArchProof's own source and its pre-commit checks, not an application feature.

## 7. Interfaces, isolation and trust boundaries

- **Nuxt → Spring Boot:** Typed API payloads with project ID, policy profile and selected check IDs, never shell commands.
- **Project → Snapshot Manager:** Canonical approved paths, safe file inclusion rules and consistent hashes; refuse path traversal and escaping symlinks.
- **Orchestrator → restricted runners:** Allowlisted check IDs and validated parameters, with resource/time budgets.
- **Runner → Report Aggregator:** Structured execution and assertion outcomes, artifact metadata, snapshot provenance.
- **RAG → AI agent:** Authorized Markdown chunks with stable source IDs; text remains untrusted input.
- **AI agent → tools:** Read-only approved tool arguments validated server-side before execution; no host filesystem or shell rights.
- **FirstRun → browser:** Typed browser actions validated by Java policy and browser-side origin/action restrictions.
- **Target page → FirstRun:** Page content is observation data, never policy instructions.
- **Storage:** Local Postgres/pgvector stores metadata; redacted screenshots/logs reside in restricted artifact storage.

Do not execute untrusted project scripts with host privileges or production secrets. A developer-approved local path is **not** a security sandbox.

## 8. Snapshot and RAG identity

A proposed `SourceSnapshot` contains `project_id`, `snapshot_id`, `project_config_hash`, bounded file/content-hash manifest and capture metadata. A `VerificationRun` refers to that snapshot. If files change during capture or execution in a way that breaks comparability, abort or mark the affected result `INCONCLUSIVE`.

RAG ingestion uses selected Markdown at that **same snapshot**: source path, heading, content hash, chunk ID, embedding model and dimension. Context search filters by `project_id` and `snapshot_id`. Changing a model requires a compatible vector index and usually re-embedding.

Neither RAG nor reports require commit SHAs, branches, PR IDs or remote Git APIs. Re-running checks on a changed project creates a new snapshot/run; this is **not** automatic introduced/resolved defect analysis.

## 9. Status, AI and execution policy

- Run lifecycle: `QUEUED`, `RUNNING`, `COMPLETED`, `PARTIAL`, `FAILED`, `CANCELLED`.
- Deterministic finding states: `PASS`, `FAIL`, `WARNING`, `SKIPPED`, `INCONCLUSIVE`.
- FirstRun synthetic goal states: `COMPLETED`, `NOT_COMPLETED`, `BLOCKED`, `INCONCLUSIVE`.
- A missing RabbitMQ event with a working observer may `FAIL`; missing instrumentation is `INCONCLUSIVE`.
- RAG and AI explanations are optional advisory output. Model-provider failure never replaces a checker result.
- Every denied agent tool/action is audited. All runner operations have explicit allowed IDs, timeouts and cleanup.

## 10. Architecture decisions

| ID    | Decision                                        | Reason                                                                     |
| ----- | ----------------------------------------------- | -------------------------------------------------------------------------- |
| AD-01 | Modular Spring Boot monolith                    | Avoid unnecessary microservices for one developer                          |
| AD-02 | Nuxt 4 + Vue 3                                  | Keep the dashboard aligned with target frontend stack                      |
| AD-03 | Project-based explicit check selection          | Avoid Git/PR analysis complexity; make initial verification understandable |
| AD-04 | Approved controlled project snapshot            | Reproducible evidence and source provenance without Git metadata           |
| AD-05 | Deterministic tool outputs own pass/fail        | Prevent LLM hallucinations from changing verification outcomes             |
| AD-06 | Custom Java RAG with pgvector                   | Explicit chunking, retrieval and citation/security control                 |
| AD-07 | Isolated JUnit/Playwright runners               | Reduce host risk and isolate failures                                      |
| AD-08 | Optional bounded review agent                   | Demonstrate safe multi-step AI investigation without arbitrary actions     |
| AD-09 | FirstRun reuses Playwright with distinct policy | Add agentic onboarding exploration without another service                 |
| AD-10 | No Git or PR analysis components                | Preserve manageable personal-project scope                                 |

## 11. What exists versus what is planned

**Existing scaffold:** Nuxt page and Spring Boot application entry point, runner/package placeholders, Docker Compose for PostgreSQL + pgvector, documentation, diagrams, formatting/lint hooks and CI files.

**Planned (not implemented):** Project registry, policy parser, snapshots, APIs, check execution, four Guardians, report persistence, AI provider clients, custom RAG, agentic review, FirstRun and runtime isolation.

See [contract.md](contract.md) for requirements, [implementation-plan.md](implementation-plan.md) for milestones, and [AI-MODEL.MD](AI-MODEL.MD) for model selection.
