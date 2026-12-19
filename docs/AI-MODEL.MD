# ArchProof — AI Model Selection Guide

**Project:** ArchProof — Agentic AI-Assisted Full-Stack Project Verification  
**Purpose:** General model-selection reference for developers and users with different tasks, hardware, and budgets  
**Status:** Decision guide; the base repository does not implement AI model loading  
**Reviewed:** 2026-11-21

> **Selection principle:** Choose models by **task requirements**, **available memory and acceleration**, **measured tool-call reliability**, **latency**, and **data privacy**. There is no universal “best model” or required computer configuration. A lightweight text model may be preferable for an API/tool integration test, while a larger multimodal model may help with difficult FirstRun journeys. Every AI feature is optional.

## 1. Which ArchProof jobs actually need AI?

| Component / job                                           | Generative LLM?                | What determines correctness?                                                                                  |
| --------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Project registry, policy validation and snapshot handling | **No**                         | Approved local paths, configured checks and controlled source/config hashes                                   |
| Architecture Guardian                                     | **No**                         | ArchUnit and Nuxt/ESLint rules                                                                                |
| Flow Guardian                                             | **No**                         | JUnit, Testcontainers and observable workflow assertions                                                      |
| Security Guardian                                         | **No**                         | Authorization and policy tests                                                                                |
| Standard Experience Guardian                              | **No**                         | Playwright, axe-core, viewport and screenshot assertions                                                      |
| Custom Java RAG retrieval                                 | **No generative LLM required** | An embedding model for semantic search, or keyword search without ML                                          |
| Bounded AI Review Agent                                   | **Optional LLM**               | Grounded tool selection and explanations; deterministic findings remain authoritative                         |
| FirstRun Guardian's dynamic browser exploration           | **Optional LLM**               | Model chooses proposed browser actions; policy validates them; deterministic assertions judge goal completion |
| Report Aggregator                                         | **No**                         | Versioned runner evidence and coverage metadata                                                               |

**AI-disabled mode is a required product capability.** Local models and hosted free tiers may fail, be slow, or impose quotas without preventing deterministic verification. A generative model can never certify a test as passing merely because its explanation sounds convincing.

## 2. Decide by task first

| Goal                                                          | What the model must be good at                                        | Practical starting candidates                      | Why                                                                         |
| ------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------- |
| Develop the Java LLM adapter and tool registry                | Valid JSON/tool schema, fast feedback, low memory                     | `qwen3:1.7b`, `qwen3.5:2b-q4_K_M`                  | Small models make iterative integration cheap, but may choose poor actions  |
| Explain architecture and workflow failures with ADR citations | Structured text reasoning, tool calls, grounding                      | `qwen3:4b`, `qwen3.5:4b-q4_K_M`, `phi4-mini`       | Review is evidence interpretation, not raw code generation                  |
| Run text-first FirstRun journeys                              | Repeated reliable element/tool selection from accessibility snapshots | `qwen3.5:4b-q4_K_M`; compare `qwen3:4b`            | Text observations are cheaper than screenshots; validate all tool arguments |
| Inspect ambiguous UI screenshots                              | Multimodal image comprehension plus stable action planning            | `qwen3.5:4b-q4_K_M`; compare `gemma3:4b`           | Vision is useful only when DOM/accessibility observations are insufficient  |
| Investigate more complex multi-step project findings          | Longer reasoning chains and better tool selection                     | `qwen3.5:9b-q4_K_M`                                | More capable candidate with greater CPU/RAM/VRAM cost; benchmark against 4B |
| Index short architecture decisions and Markdown chunks        | Fast, accurate semantic embeddings                                    | `embeddinggemma:300m`                              | Small dedicated model, not a conversational LLM                             |
| Index mixed English/Vietnamese engineering documents          | Cross-language retrieval, strong query-to-document matches            | `qwen3-embedding:0.6b`, `embeddinggemma:300m`      | Test cross-language recall on the actual docs before deciding               |
| Keep RAG footprint minimal                                    | Small embedding weights; acceptable retrieval quality                 | `nomic-embed-text`, `embeddinggemma:300m-qat-q4_0` | Trade some quality/features for smaller models                              |

**FirstRun design:** Prefer Playwright accessibility-tree/DOM observations and typed tool calls. Vision should be optional. For safety, no LLM is allowed to choose the target origin, authorize an action, execute arbitrary JavaScript, or declare completion without the configured goal assertion.

## 3. Decide by hardware and available resources

These are **planning tiers, not official minimum requirements**. System RAM is shared with the operating system, the Java API, Nuxt, PostgreSQL, Docker, Chromium, and the local inference process. GPU VRAM and actual model/runtime support matter as much as system RAM; a GPU is helpful but not mandatory. Quantization, context length and concurrent sessions change the footprint substantially.

| Hardware profile                                                | Sensible local model starting point                           | Suitable ArchProof work                                                         | Important caveat                                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **About 8 GB RAM, CPU or integrated GPU**                       | `qwen3:1.7b` or `qwen3.5:2b-q4_K_M` + a small embedding model | Tool-loop development, small RAG indexes, simple text-first experiments         | Full app + Chromium + JVM + model may exceed available memory; use models one at a time or hosted inference |
| **About 16 GB RAM, CPU or integrated GPU**                      | `qwen3.5:4b-q4_K_M` + `embeddinggemma:300m`                   | Balanced local review and constrained FirstRun experiments                      | Some CPU-only multi-step journeys will be slow; begin with one session and modest context                   |
| **About 32 GB RAM, CPU or integrated GPU**                      | 4B as a baseline; optionally benchmark `qwen3.5:9b-q4_K_M`    | Longer context, more demanding agent tests, larger retrieval workloads          | RAM capacity does not imply fast tokens/sec without acceleration                                            |
| **Dedicated GPU with sufficient free VRAM**                     | 4B, or 9B when weights + context fit comfortably              | Interactive agent investigation, higher throughput                              | VRAM needs exceed download sizes; partial offloading may be slower than expected                            |
| **No suitable local inference resources / hosted or CI runner** | Opt-in supported hosted free-tier model                       | Compare provider tool-call reliability, run agents without local inference load | Quotas, terms, privacy, availability and data transfer policies vary                                        |

**How to estimate fit:** Check the model's quantized weight size, free memory **after the development stack starts**, context/KV-cache memory, number of concurrent requests, and whether inference uses GPU or CPU (`ollama ps`). Try a real ArchProof tool-selection sequence instead of relying on advertised parameter counts or context windows. Start around **4K context and one active agent session** as a conservative _benchmark configuration_, then increase only when justified by measurements.

**Download sizes are not peak memory requirements.** The approximate sizes below correspond to model tags reviewed on 2026-11-21; available tags, quantizations, and sizes can change.

## 4. Generative model comparison

| Ollama tag              | Approx. download | Primary goal / strengths                                                                   | Relative resource tier | Main trade-offs                                                                   |
| ----------------------- | ---------------: | ------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------------------- |
| **`qwen3:1.7b`**        |          ~1.4 GB | Lightweight tool/JSON adapter development, simple read-only reasoning                      | Very light             | More fragile multi-step planning, tool arguments and grounding                    |
| **`qwen3.5:2b-q4_K_M`** |          ~1.9 GB | Small multimodal/tool-capable model for basic FirstRun and low-footprint tests             | Light                  | Vision/reasoning can be limited; inspect and validate every action                |
| **`qwen3:4b`**          |          ~2.5 GB | Text-focused Review Agent: ADR explanations, code-related tool calls, structured snapshots | Moderate               | Not a screenshot-vision model; rely on textual browser observations               |
| **`phi4-mini`**         |          ~2.5 GB | Alternative compact structured reasoning and function-calling benchmark                    | Moderate               | Must test tool compatibility; not the primary visual-browser choice               |
| **`qwen3.5:4b-q4_K_M`** |          ~3.3 GB | General-purpose balance for Review Agent and text/vision FirstRun                          | Moderate               | Agent planning still imperfect; CPU latency and memory context can be significant |
| **`gemma3:4b`**         |          ~3.4 GB | Multimodal screenshot understanding and visual interpretation comparison                   | Moderate               | Do not assume identical native tool-calling or schema reliability to Qwen         |
| **`qwen3.5:9b-q4_K_M`** |          ~6.6 GB | Higher-capability multi-step, tool-use and image-reasoning benchmark                       | Heavy                  | Large RAM/VRAM and latency footprint, especially CPU-only                         |

The relative tiers describe expected resource pressure **at similar quantization and context**, not a speed benchmark. `qwen3.5:9b-q4_K_M` is a _quality experiment_ rather than the default for every user. `qwen3:4b` can be preferable to a multimodal model if all observations are textual. `gemma3:4b` is best treated as a visual comparison candidate until its tool-call behavior is evaluated with the intended runtime and schemas.

### Example task-to-model decisions

- **Read-only code review, mainly text:** Start with `qwen3:4b` or `qwen3.5:4b-q4_K_M`; compare tool-call success, ADR citation validity, and latency.
- **Browser agent operating from accessible UI text:** Start with `qwen3.5:4b-q4_K_M`; benchmark the 2B variant for lower memory use and the 9B variant for harder goals.
- **Image-dependent UI observations:** Start with Qwen3.5 4B; benchmark Gemma 3 4B for screenshot understanding separately from action planning.
- **Learning/implementing the agent framework:** A 1.7B or 2B model is enough to test the controller, allowed tool registry, and audit system, even if its answers are not strong enough for production-quality investigations.
- **When a model repeatedly invents tools or ignores schemas:** Try a stronger model or a hosted option, but continue enforcing the same deterministic policies rather than relaxing controls.

## 5. Embedding model comparison for custom Java RAG

An embedding model maps text to vectors for pgvector; it **does not generate explanations** or select browser actions. Select embedding models by retrieval quality, language coverage, document chunk length, speed and memory, independent of the chosen generative LLM.

| Ollama tag                     | Approx. download | Primary goal                                               | Advantages                                          | Limitations                                                      |
| ------------------------------ | ---------------: | ---------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| **`embeddinggemma:300m`**      |          ~622 MB | Default general Markdown/ADR retrieval                     | Small, multilingual, suited to bounded chunks       | Relatively short advertised input context; split docs by heading |
| `embeddinggemma:300m-qat-q4_0` |          ~239 MB | Very small local embedding footprint                       | Lightweight quantized variant                       | Quantization may change ranking quality; benchmark retrieval     |
| `qwen3-embedding:0.6b`         |          ~639 MB | Cross-language and longer-document retrieval comparisons   | Multilingual alternative; longer advertised context | More processing; still chunk and evaluate                        |
| `nomic-embed-text`             |          ~274 MB | Small English-first or minimal-resource retrieval baseline | Small local download                                | Confirm suitability for multilingual technical documentation     |

**RAG requirements:** Index and query using the same model/version/configuration. Persist embedding model identifier, actual vector dimension, chunk strategy, project and source snapshot. Changing models generally requires re-embedding and a compatible pgvector index; unrelated vector spaces must never be mixed. Benchmark top-k ADR recall and exact citation resolution. Keep a keyword/full-text fallback if semantic embeddings are disabled.

## 6. Suggested combinations and installation commands

These are **options to choose from**, not models that must all be downloaded or loaded simultaneously.

| Profile                    | Language model                                              | Embeddings                     | When it fits                                                              |
| -------------------------- | ----------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| No AI                      | None                                                        | None (optional keyword search) | Deterministic four-Guardian verification only; zero model dependency      |
| Low footprint              | `qwen3:1.7b`                                                | `nomic-embed-text`             | Low available RAM, adapter development and basic retrieval                |
| Balanced local             | `qwen3.5:4b-q4_K_M`                                         | `embeddinggemma:300m`          | General use on a mid-range development system                             |
| Text-focused review        | `qwen3:4b`                                                  | `qwen3-embedding:0.6b`         | Code/ADR explanation, multilingual documentation, no image requirement    |
| Multimodal comparison      | `qwen3.5:4b-q4_K_M`                                         | `embeddinggemma:300m`          | FirstRun with optional screenshot interpretation                          |
| Higher-capacity experiment | `qwen3.5:9b-q4_K_M`                                         | `qwen3-embedding:0.6b`         | Systems with sufficient free memory/acceleration; benchmark value over 4B |
| Hosted-agent hybrid        | A provider's currently offered free-tier tool-capable model | Local `embeddinggemma:300m`    | Slow local agent inference; explicit privacy/rate-limit acceptance        |

Install the chosen local pair (example for the balanced profile):

```bash
ollama pull qwen3.5:4b-q4_K_M
ollama pull embeddinggemma:300m
ollama run qwen3.5:4b-q4_K_M
ollama ps
```

For lower resource use:

```bash
ollama pull qwen3:1.7b
ollama pull nomic-embed-text
```

For text-focused review:

```bash
ollama pull qwen3:4b
ollama pull qwen3-embedding:0.6b
```

For stronger and visual comparison (optional; benchmark one model at a time):

```bash
ollama pull qwen3.5:9b-q4_K_M
ollama pull gemma3:4b
ollama pull phi4-mini
```

To inspect loaded models and resource offload, use `ollama ps`; to unload a model, use `ollama stop <model-name>`. On Windows, macOS and Linux, compare system memory, CPU use, GPU use and time per agent step with **the actual full application stack running**.

## 7. Proposed ArchProof provider configuration

See **[README: AI model configuration](../README.md#ai-model-configuration-proposed)** for complete example YAML profiles and optional model overrides. Those YAML examples are **not active settings** in the current scaffold.

Guidelines for a future Java implementation:

- `ai.enabled: false` is the safe default; deterministic verification remains usable without AI.
- Model selection for `llm` and `embeddings` is independent; FirstRun and the Review Agent may use different model IDs through the same provider abstraction.
- Bound tool calls, prompt/context size, concurrency, session duration and browser steps in Java, not only in prompts.
- Review Agent uses read-only repository/result tools; FirstRun uses a separate approved, audited browser action allowlist.
- Ollama exposes local chat/tool APIs at `POST http://localhost:11434/api/chat` and embeddings at `POST http://localhost:11434/api/embed`; provider adapters, validation, retries and secret handling must still be implemented.
- If the model/provider cannot perform required structured tool calls, mark the optional agent feature unavailable rather than silently substituting unverified natural-language actions.

## 8. Local models versus free hosted providers

| Option                                 | Best for                                                      | Cost model                               | Caveats                                                                     |
| -------------------------------------- | ------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------- |
| Local Ollama                           | Privacy-controlled development and predictable offline access | No per-request API charge                | Hardware, electricity, downloads and maintenance still have costs           |
| Gemini API free tier (eligible models) | Testing capabilities beyond the local machine                 | Free within current eligible tier/quotas | Availability, model support, rate limits and data-handling terms can change |
| GroqCloud free plan (eligible models)  | Fast hosted generation / repeated agent steps                 | Free within current limits               | Per-model quotas and available tool-compatible models can change            |

Hosted inference is **opt-in**. Do not send private repositories, secrets, production data, sensitive screenshots, or customer information to hosted services without explicit authorization and an appropriate data-use review. A free tier is not unlimited or guaranteed permanent. A provider's availability does not imply it supports the required tool-calling format.

## 9. Benchmark before choosing a default

Use the **same project snapshot, policies, evidence, prompts, tool schemas, browser fixtures, context budget and concurrency** for each comparison.

| Measure                 | Review Agent                                    | FirstRun Guardian                                  | RAG embeddings                                 |
| ----------------------- | ----------------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| Accuracy                | Correct explanation of seeded violations        | Goal completion by objective assertion             | Known relevant ADR appears in top-k            |
| Tool/action reliability | Valid tool names and typed JSON arguments       | Safe, valid browser actions; no invented selectors | Not applicable                                 |
| Grounding               | Resolvable source IDs; no invented rule         | Real observations; no false success/human-UX claim | Correct project and source snapshot            |
| Speed                   | Per-call and complete review latency            | Per-action and total journey latency               | Indexing and retrieval latency                 |
| Resource footprint      | Peak memory, CPU/GPU, context usage             | Peak memory with Chromium/JVM                      | Peak indexing memory and disk                  |
| Failure behavior        | Tool-policy refusal, timeout, budget exhaustion | `BLOCKED`, `NOT_COMPLETED` or `INCONCLUSIVE`       | Keyword fallback / explicit unavailable status |

Recommended initial tests: five seeded review findings, three controlled FirstRun journeys, and 10–20 ADR retrieval queries. Include a case that challenges tool schema correctness, a missing UI control, an out-of-origin link, and a document changed between project snapshots. Repeat each trial and record real resource usage on the deployment hardware.

**Decision rule:** Select the **smallest acceptable model** that meets task correctness, safety and latency goals in the intended environment—not the largest model that technically fits in memory.

## 10. Official references

Model tags and approximate download sizes were checked against these sources on **2026-11-21**; revisit them when choosing a model because offerings can change.

- [Ollama Qwen3.5 tags](https://ollama.com/library/qwen3.5/tags)
- [Ollama Qwen3 library](https://ollama.com/library/qwen3)
- [Ollama Phi-4 Mini](https://ollama.com/library/phi4-mini)
- [Ollama Gemma 3](https://ollama.com/library/gemma3)
- [Ollama EmbeddingGemma tags](https://ollama.com/library/embeddinggemma/tags)
- [Ollama Qwen3 Embedding](https://ollama.com/library/qwen3-embedding)
- [Ollama Nomic Embed Text](https://ollama.com/library/nomic-embed-text)
- [Ollama tool calling](https://docs.ollama.com/capabilities/tool-calling)
- [Ollama embeddings API](https://docs.ollama.com/api/embed)
- [Ollama FAQ: context/runtime](https://docs.ollama.com/faq)
- [Gemini API pricing/free-tier policies](https://ai.google.dev/gemini-api/docs/pricing)
- [GroqCloud rate limits](https://console.groq.com/docs/rate-limits)
