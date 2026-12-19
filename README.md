# ArchProof

> **Agentic AI-Assisted Full-Stack Project Verification** — base monorepo scaffold only.

ArchProof is a planned **local-first project verification tool** for Spring Boot + Vue/Nuxt applications. It analyzes an **explicitly approved local project** by running a configured set of architecture, backend workflow, security and browser/UI checks—not Git commits, branches or pull requests. A custom Java RAG engine and **bounded read-only AI Review Agent** will optionally explain verified findings. A later **FirstRun Guardian** will attempt approved synthetic onboarding goals using restricted Playwright actions.

**Scope choice:** The Git Change Analyzer and GitHub/Azure DevOps PR integrations have been **removed**, not merely postponed. Git is used only for developing this repository, pre-commit hooks and CI.

**Current status:** This repository includes bootstraps, tooling and documents **only**. It does **not** implement the verifiers, RAG, agents, FirstRun browser interactions, production APIs, persisted entities, or functional UI. See the milestones in the plan.

## Documentation

- [Product contract](docs/contract.md) — binding scope, nonfunctional requirements, security constraints and acceptance tests.
- [Implementation plan](docs/implementation-plan.md) — dependency-ordered, **no-deadline** personal-project milestones.
- [Software architecture](docs/architecture.md) — updated component diagram, verification flow and trust boundaries.
- [AI model selection guide](docs/AI-MODEL.MD) — general model comparisons by task, available hardware, budget, and measured reliability.

The generated diagrams are at `docs/images/archproof-architecture.png` and `docs/images/verification-flow.png`; editable Graphviz sources live under `docs/diagrams/`.

## Technology choices

| Area                                | Base technology                                       | Status                                                                          |
| ----------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Dashboard                           | Nuxt 4, Vue 3, TypeScript, Pinia                      | Placeholder page only                                                           |
| Core API                            | Java 21, Spring Boot 4.1.2                            | Application entry point only                                                    |
| Browser testing adapter             | Node.js, Playwright                                   | Configuration only; zero test cases                                             |
| FirstRun onboarding analysis (v0.2) | Reuses Playwright + bounded Java agent                | Planned only; goal-based synthetic-agent journeys with objective success checks |
| Nuxt architecture adapter           | TypeScript/ESLint                                     | Workspace placeholder                                                           |
| Database                            | PostgreSQL 17 + pgvector via Docker Compose           | Infrastructure only; not connected to API                                       |
| RAG                                 | Custom Java pipeline, embedding HTTP API and pgvector | Planned, **no Spring AI**                                                       |
| Agent                               | Bounded multi-step read-only tool-calling loop        | Planned, no agent framework                                                     |
| Optional model provider             | Ollama (local) or free-tier hosted adapter            | Proposed configuration only; no model clients implemented                       |
| Quality                             | Prettier, ESLint, Java Checkstyle, Husky, lint-staged | Configured, not installed in archive                                            |
| CI                                  | GitHub Actions                                        | Formatting + lint + build verification                                          |

## Prerequisites

- Node.js **22.12+** and npm 10+
- Java **21**, Apache Maven **3.9+**
- Git
- Docker + Compose (optional until a database feature is implemented)
- Ollama (optional; needed only when you choose to run local AI models in later milestones)

## First run

```bash
# From extracted archproof/
git init
npm install

# Optional local PostgreSQL + pgvector
cp .env.example .env
docker compose up -d

# Terminal 1 — Nuxt dashboard: http://localhost:3000
npm run dev:web

# Terminal 2 — Spring Boot bootstrap: http://localhost:8080
npm run dev:api
```

`git init` should happen before `npm install` so Husky installs its Git hook. If you install first, run `npm run hooks:install` after initializing Git. The Spring Boot app has **no HTTP routes**; a root `404` is normal. Database connection, project verification and YAML loading are not wired yet.

This ZIP does not contain downloaded dependencies, `.git`, or a generated `package-lock.json`. After installing dependencies, **commit the generated lockfile**. CI uses `npm ci` when it exists and `npm install` otherwise.

## Quality commands

```bash
npm run format          # APPLY Prettier to all supported files (including docs/AI-MODEL.MD)
npm run format:check    # CHECK formatting; never changes files
npm run lint:js         # ESLint for Nuxt, browser-runner, analyzer, and root scripts
npm run lint:java       # Checkstyle (Maven required)
npm run lint            # Both JS/TS/Vue lint and Java lint
npm run check           # Full formatting + lint checks
npm run precommit:check # Check only applicable staged files via lint-staged
npm run build:web       # Nuxt build
npm run test:api        # Maven tests and validation
```

### Pre-commit rules

`.husky/pre-commit` calls `lint-staged`. Staged supported files (including uppercase `.MD` documentation) are checked with **`prettier --check`**, not `--write`. Changes to `.vue`/TS/JS under `apps/web` also trigger the Nuxt ESLint check. Browser/analyzer files trigger their respective ESLint checks. Staged `.java` files trigger the Maven Checkstyle check.

If a check fails, `git commit` is **rejected**. Fix the file yourself (`npm run format` for formatting), stage the changes again, and retry. The hook does not silently format or alter your staged content. It intentionally fails if required dependencies are not installed. Git hooks can be bypassed locally, so CI runs independent checks as a second safeguard.

Prettier includes plugins for Java and XML. ESLint handles Vue/TypeScript/JavaScript. Checkstyle handles Java source-level lint beyond formatting. Maven and npm will download dependencies on the first run.

## Verification scope: approved local project (planned)

ArchProof does **not** implement Git analysis or provider PR integration. Instead, the developer selects an approved local project, validates its configuration and chooses which explicitly approved checks to run.

| User action               | What happens                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Run configured checks** | Execute every enabled approved check for the selected project                                        |
| **Run selected checks**   | Execute an explicit allowlisted subset, while clearly marking remaining required checks as `SKIPPED` |
| **View report**           | Inspect rule/test results, coverage, source snapshot identity, logs, screenshots and traces          |
| **Ask AI to explain**     | Optionally retrieve approved ADRs and let the read-only Review Agent investigate stored evidence     |
| **FirstRun (later)**      | Let a permission-bounded browser agent attempt one synthetic onboarding goal                         |

A future `archproof.yml` will declare the approved project subdirectories, checks, UI origins, fixtures and budgets. The illustrative configuration is [`configs/archproof.example.yml`](configs/archproof.example.yml). **No backend code currently loads or runs it.**

To keep reports attributable and avoid stale RAG context, each verification run will capture a **controlled source/config/document snapshot ID**. This does not require Git; no commit or branch metadata is needed. Verification results do not claim that an issue was introduced by a particular change.

See [`docs/contract.md`](docs/contract.md) and [`docs/architecture.md`](docs/architecture.md) for the planned project-based process and safety requirements.

## AI model configuration (proposed)

**No AI is necessary for project selection, policy validation or the four deterministic Guardians.** The read-only Review Agent and dynamic FirstRun browser agent are optional LLM capabilities, while semantic RAG can use a lightweight embedding model. The intended Java provider adapter is designed to support different hardware profiles and hosted providers without changing the verification engine.

Choose a model using **task type**, **available RAM/VRAM after the app stack loads**, **CPU/GPU acceleration**, **tool-call reliability**, **latency**, and **privacy**. See [`docs/AI-MODEL.MD`](docs/AI-MODEL.MD) for a general comparison of Qwen3/3.5, Phi-4 Mini, Gemma 3, EmbeddingGemma, Qwen3 Embedding and Nomic, including sizing caveats and benchmark guidance.

> **All examples below are proposed YAML configuration contracts.** The base scaffold does not load them or integrate Ollama/hosted APIs yet. [`configs/ai.example.yml`](configs/ai.example.yml) remains a proposal. Apply **one** complete profile; small model overrides replace keys in that profile rather than being appended as independent YAML documents.

### Profile 0 — Deterministic verification only (no model or API cost)

```yaml
ai:
  enabled: false
firstrun:
  enabled: false
```

Use on any machine capable of running the underlying verification stack. Optional keyword search does not require embeddings. This is the required fallback if AI is unavailable.

### Profile 1 — Low footprint (limited free memory / CPU-first testing)

Models: `qwen3:1.7b` for basic tool-controller development and `nomic-embed-text` for small retrieval experiments.

```bash
ollama pull qwen3:1.7b
ollama pull nomic-embed-text
```

```yaml
ai:
  enabled: true
  provider: ollama
  base_url: http://127.0.0.1:11434
  llm:
    model: qwen3:1.7b
    context_tokens: 4096
  embeddings:
    provider: ollama
    model: nomic-embed-text
  review_agent:
    enabled: true
    max_tool_calls: 5
  limits:
    max_concurrent_sessions: 1
    request_timeout_seconds: 120
firstrun:
  enabled: false
```

This is best for testing the Java agent's API and tool policy, **not** for claiming strong multi-step investigation or synthetic usability results. On an 8 GB system the full Java/Nuxt/Docker/Chromium stack may need to be run in stages.

### Profile 2 — Balanced local (mid-range hardware; general ArchProof use)

Models: `qwen3.5:4b-q4_K_M` for review/FirstRun agents and `embeddinggemma:300m` for RAG. A reasonable **starting experiment** on a system with roughly 16 GB or more available system memory, subject to real app-stack usage.

```bash
ollama pull qwen3.5:4b-q4_K_M
ollama pull embeddinggemma:300m
```

```yaml
ai:
  enabled: true
  provider: ollama
  base_url: http://127.0.0.1:11434
  llm:
    model: qwen3.5:4b-q4_K_M
    context_tokens: 4096
  embeddings:
    provider: ollama
    model: embeddinggemma:300m
  review_agent:
    enabled: true
    max_tool_calls: 8
  limits:
    max_concurrent_sessions: 1
    request_timeout_seconds: 120
firstrun:
  enabled: false # enable only when the browser policy and goal evaluator exist
  observation_mode: accessibility_tree
  max_steps: 12
  screenshots: on_failure
  require_approved_origin: true
```

Use the text-based accessibility tree first; enable screenshot vision only when necessary. Context and timeouts are conservative samples rather than hardware guarantees.

### Profile 3 — Text-focused code/ADR review

Choose this when screenshots are unnecessary and the main workload is retrieving documentation and explaining deterministic findings. `qwen3:4b` handles text/tool use; `qwen3-embedding:0.6b` can be benchmarked for multilingual retrieval.

```bash
ollama pull qwen3:4b
ollama pull qwen3-embedding:0.6b
```

```yaml
ai:
  enabled: true
  provider: ollama
  base_url: http://127.0.0.1:11434
  llm:
    model: qwen3:4b
    context_tokens: 4096
  embeddings:
    provider: ollama
    model: qwen3-embedding:0.6b
  review_agent:
    enabled: true
    max_tool_calls: 8
  limits:
    max_concurrent_sessions: 1
    request_timeout_seconds: 120
firstrun:
  enabled: false # optionally test text-only snapshots after browser safeguards exist
```

### Profile 4 — Higher-capacity agent benchmark (ample RAM/VRAM)

This is a quality/performance comparison against smaller models, not a mandatory or universal upgrade. `qwen3.5:9b-q4_K_M` needs substantially more runtime memory than its download size; acceleration may be necessary for acceptable multi-step latency.

```bash
ollama pull qwen3.5:9b-q4_K_M
ollama pull qwen3-embedding:0.6b
```

```yaml
ai:
  enabled: true
  provider: ollama
  base_url: http://127.0.0.1:11434
  llm:
    model: qwen3.5:9b-q4_K_M
    context_tokens: 8192
  embeddings:
    provider: ollama
    model: qwen3-embedding:0.6b
  review_agent:
    enabled: true
    max_tool_calls: 12
  limits:
    max_concurrent_sessions: 1
    request_timeout_seconds: 180
firstrun:
  enabled: false
```

### Alternative model choices — YAML overrides

Replace the indicated value in **one selected full profile**; do not load all alternative models together. These examples show each candidate's purpose, not an unconditional recommendation.

| Model                    | Replace configuration key with                      | When to consider                                                    |
| ------------------------ | --------------------------------------------------- | ------------------------------------------------------------------- |
| Qwen3.5 2B               | `ai.llm.model: qwen3.5:2b-q4_K_M`                   | Small multimodal/text-first FirstRun experiments                    |
| Qwen3 1.7B               | `ai.llm.model: qwen3:1.7b`                          | Lowest-footprint agent API development                              |
| Qwen3 4B                 | `ai.llm.model: qwen3:4b`                            | Text-focused tool selection and code review                         |
| Qwen3.5 4B               | `ai.llm.model: qwen3.5:4b-q4_K_M`                   | Balanced tool calling and optional vision                           |
| Phi-4 Mini               | `ai.llm.model: phi4-mini`                           | Compare structured reasoning/tool behavior                          |
| Gemma 3 4B               | `ai.llm.model: gemma3:4b`                           | Compare screenshot understanding; independently verify tool support |
| Qwen3.5 9B               | `ai.llm.model: qwen3.5:9b-q4_K_M`                   | Higher-capacity benchmark with resource headroom                    |
| EmbeddingGemma 300M      | `ai.embeddings.model: embeddinggemma:300m`          | Standard multilingual Markdown retrieval                            |
| Quantized EmbeddingGemma | `ai.embeddings.model: embeddinggemma:300m-qat-q4_0` | Very small retrieval footprint                                      |
| Qwen3 Embedding 0.6B     | `ai.embeddings.model: qwen3-embedding:0.6b`         | Benchmark multilingual/longer-context retrieval                     |
| Nomic Embed Text         | `ai.embeddings.model: nomic-embed-text`             | Minimal-footprint embedding baseline                                |

Example for swapping the full profile's language model:

```yaml
ai:
  llm:
    model: phi4-mini
```

This is a **partial override**, not a complete standalone file. Changes to the embedding model require rebuilding compatible vector indexes; never mix embeddings from different models in one vector space.

### Optional FirstRun switch (only after safe browser actions are implemented)

```yaml
firstrun:
  enabled: true
  observation_mode: accessibility_tree
  max_steps: 12
  screenshots: on_failure
  require_approved_origin: true
```

FirstRun requires approved local/staging origins, synthetic accounts, typed tool permissions, and an independent success assertion. An agent's failed journey is not a measured human usability result.

### Profile 5 — Hosted free-tier agent + local embeddings (future adapter)

Choose this when local model latency or available memory is insufficient, or to benchmark model quality. Hosted providers must explicitly support the intended tool interface and be permitted to receive the selected data.

```yaml
ai:
  enabled: true
  provider: hosted # illustrative adapter, not implemented
  hosted:
    service: groq # or gemini; check currently supported free-tier models
    model: REPLACE_WITH_VERIFIED_MODEL_ID
    api_key_env: ARCHPROOF_AI_API_KEY
  embeddings:
    provider: ollama
    model: embeddinggemma:300m
  limits:
    max_concurrent_sessions: 1
firstrun:
  enabled: false
```

A free-tier provider is neither unlimited nor guaranteed permanent. Do not commit credentials, and review the provider's terms before sending repository content, screenshots or application data off-device.

## Planned FirstRun Guardian (v0.2)

**FirstRun Guardian** is a planned part of **Experience Guardian**, not a separate product or a fifth deterministic verifier. It will use an AI agent to attempt an approved first-time-user goal in an isolated Playwright session, using synthetic accounts and restricted local/staging origins. Its goal evaluator will check objective completion evidence and show a step-by-step timeline of browser actions, errors, detours, and policy decisions.

The report will say whether the **synthetic agent** completed the task (`COMPLETED`, `NOT_COMPLETED`, `BLOCKED`, or `INCONCLUSIVE`). It will **not** claim that real first-time users find the app easy or assign unsupported human usability scores. Design-aesthetic or "AI slop" grading is **not planned**.

Reserved scaffold locations:

- `apps/api/src/main/java/dev/archproof/api/agent/firstrun/` — bounded agent controller and tool policy integration.
- `apps/api/src/main/java/dev/archproof/api/experience/firstrun/` — approved onboarding goals, deterministic completion assertions, evidence normalization.
- `apps/browser-runner/src/firstrun/` — future Playwright action/observation adapter.
- `apps/browser-runner/tests/firstrun/` — future synthetic onboarding tests.
- `apps/web/app/components/firstrun/` — future agent journey timeline interface.

This extension follows the initial verification core and has **no deadline**. The provided `configs/firstrun.example.yml` is a proposed policy example, not a currently executable configuration.

## Repository layout

```text
archproof/
├── apps/
│   ├── web/                  # Nuxt dashboard
│   ├── api/                  # Spring Boot core
│   └── browser-runner/       # Playwright adapter (no test cases)
├── packages/
│   └── nuxt-analyzer/        # Future Nuxt architecture checks
├── docs/
│   ├── contract.md
│   ├── implementation-plan.md
│   ├── architecture.md
│   ├── AI-MODEL.MD           # General model/task/hardware selection guide
│   ├── images/               # Generated architecture + flow diagrams
│   └── diagrams/             # Editable Graphviz sources
├── configs/archproof.example.yml # Proposed, not-active project policy
├── configs/ai.example.yml        # Proposed, not-active AI configuration
├── infra/postgres/init/      # pgvector bootstrap only
├── .github/workflows/        # Quality CI
├── .husky/pre-commit         # Reject failed format/lint checks
├── docker-compose.yml
└── package.json
```

## Implementation principles

- Start with a modular Spring Boot monolith and explicit contracts, not microservices.
- Deterministic verifiers own `PASS`/`FAIL`; RAG and the agent explain, not overrule, evidence.
- Run only explicitly approved tests in restricted environments; no untrusted arbitrary shell commands.
- Treat approved-project documentation, model output, screenshots, and logs as potentially untrusted data.
- The initial agent is read-only, but **genuinely agentic** through bounded, evidence-dependent tool selection.
- No timeline or fixed deadline: implement milestones at your own pace, marking complete only after verification.
- Git and GitHub Actions are **development tooling only**, not project analysis features.
