# invar

**English** | [Bahasa Indonesia](README.id.md)

> **Your AI agent fixed a bug today. *Next week, it will quietly break it again.***  
> `invar` locks verified rules into a **zero-dependency, fail-closed invariant ledger** for Claude Code, Cursor, Aider, and Windsurf.

**3 things `invar` stops immediately:**
- **Silent regressions** — *locked rules block commits with Exit `1`.*
- **Prompt drift** — *rules live in `.invar/invariants.json`, not fragile chat memory.*
- **Fake passes** — *broken regex or crashing checks halt with Exit `2` (fail-closed).*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Runtime: Node.js](https://img.shields.io/badge/Runtime-Node_>=18-brightgreen.svg)](#)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-success.svg)](#)
[![Version: v0.2.0](https://img.shields.io/badge/Version-v0.2.0-brightgreen.svg)](#)
[![CI Status](https://img.shields.io/badge/CI-Passing-brightgreen.svg)](#)

<p align="center">
  <img src="./assets/invar-mascot.jpg" alt="In-Gu — The Invar Sentinel" width="280" />
  <br />
  <b>In-Gu (GOWV-36)</b> &mdash; <i>The Invar Sentinel & Clockwork Guardian</i>
</p>

---

## Why "Invar"?

In materials science, **Invar** is the nickel-iron alloy invented by Nobel laureate Charles Édouard Guillaume. It is famous in precision physics and horology for one unique property: **a near-zero coefficient of thermal expansion**. No matter how high the heat rises, Invar refuses to deform, warp, or drift.

`invar` provides that exact physical constraint to your codebase: **when AI coding agents heat up your repository with thousands of tokens and probabilistic edits, your locked invariants refuse to bend.**

---

## The Problem: The Regression Loop of Coding Agents

You spend 45 minutes guiding your coding agent to fix a race condition in your state management layer. The agent patches the bug, runs tests, and completes the session.

Three days later, in a new session with an empty context window, you ask the agent to refactor that same module. 

**The agent quietly deletes your fix, resurrecting the exact bug you resolved earlier.**

### Why Vector Memory Fails at Code Correctness

Current developer tooling attempts to solve this with **semantic vector memory (RAG)**. This approach fails in production codebases for three structural reasons:

1. **Probabilistic vs. Deterministic**: Vector search scores cosine similarity. Code correctness is binary. A 0.82 similarity score cannot guarantee whether a critical function signature is allowed to mutate.
2. **Context Dilution**: As token counts grow, system prompt constraints undergo instruction drift. The model prioritizes local completion over distant prompt guidelines.
3. **Ephemeral State**: Chat logs and prompt context vanish across sessions and different agent vendors.

---

## The Mechanism: 3-Tier Fail-Closed Ratchet

In mechanical engineering, a ratchet permits motion in only one direction while preventing backward slippage.

`invar` applies this exact constraint to AI code modifications across **3 Enforcement Tiers**:

```
                  [Agent Proposes Code Changes]
                                │
                                ▼
                    ┌───────────────────────┐
                    │      invar check      │ ◄── Reads `.invar/invariants.json`
                    └───────────┬───────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
   [Tier 1: Linter]        [Tier 2: Guard]        [Tier 3: Policy]
  In-process regex        Runtime test command    Governance checklist
  scans codebase          must exit 0             before PR merge
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
        ┌───────────────────────┴───────────────────────┐
        │                                               │
 [Exit Code: 0]                                  [Exit Code: 1 or 2]
  Audit Passed                                  VIOLATION / FAIL-CLOSED
        │                                               │
Changes Committed                               Operation Aborted
                                                Agent receives exact trace
                                                to self-correct before commit.
```

---

## Three-State Exit Code Architecture (Fail-Closed)

`invar` strictly enforces fail-closed execution so agents can never bypass rules due to unhandled exceptions:

* **Exit Code `0` (PASS)**: All invariants satisfied. Working tree is clean.
* **Exit Code `1` (VIOLATION)**: Invariant breached. Hard gate blocks execution.
* **Exit Code `2` (FAIL-CLOSED ERROR)**: Configuration, regex, or runtime execution error. Halts immediately to prevent false-negative approvals.

---

## Quickstart

### 1. Initialize
Run inside any Git repository:
```bash
npx invar init
```
This creates a lightweight `.invar/` directory containing `invariants.json`.

### 2. Lock an Invariant

**Option A: Built-in Code Linter (Zero Scripts Needed)**
Ban forbidden patterns across your codebase instantly:
```bash
npx invar lock "Never use synchronous file reads in server routes" --pattern "fs\.readFileSync" --tag "perf"
```

**Option B: Runtime Command Guard**
Bind invariant to an automated test command:
```bash
npx invar lock "Exported schemas must match OpenAPI contract" --check "npm run test:contract" --tag "api"
```

### 3. Install Git Hook (1-Second Setup)
Automatically block coding agents and developers from committing invariant violations:
```bash
npx invar hook install
```

### 4. Verify Codebase
Audit all locked invariants against current code:
```bash
npx invar check
```

For CI pipelines and AI agents, use pipe-safe structured JSON:
```bash
npx invar check --json
```

### 5. Targeted Single-Rule Verification
In large codebases, verify a single rule in milliseconds without running the full suite:
```bash
npx invar verify INV-001
```

### 6. Search Invariant Ledger
```bash
npx invar query perf
```

---

## Comparative Matrix

| Capability | Semantic Vector Memory (Mem0 / RAG) | System Prompt Rules | invar v0.2.0 |
|---|---|---|---|
| **Enforcement Model** | Advisory (Prompt hint) | Advisory (System instructions) | **Hard Gate (Exit Code != 0 halts process)** |
| **Verification Basis** | Text similarity | Token prediction | **Deterministic line-level regex & command execution** |
| **Token Overhead** | 300 to 1,500 tokens per turn | Up to 4,000 tokens per prompt | **0 tokens consumed during code edits** |
| **Fail-Closed Guarantee**| None (Hallucinates pass) | None (Ignores prompt) | **Exit Code 2 on any runtime/regex failure** |
| **Git Pre-Commit Hook** | Not supported | Not supported | **1-click install (`invar hook install`)** |
| **Runtime Overhead** | Network request latency | LLM attention degradation | **< 15 ms local execution** |

---

## Agent Integration

### Claude Code
Add `invar check` to your `CLAUDE.md`:
```markdown
# Repository Guidelines
Before concluding any task or submitting a git commit, always execute:
- npx invar check --json
If any invariant fails, resolve the regression immediately.
```

### Cursor & Windsurf
Add a command rule in `.cursorrules` or `.windsurfrules`:
```json
{
  "postEditVerification": "npx invar check"
}
```

---

## Roadmap

- [x] v0.1.0: Canonical invariant schema, CLI runner, and regression gating.
- [x] v0.2.0: 3-Tier enforcement (Linter, Guard, Policy), Fail-Closed Exit 2, and Git hook manager.
- [ ] v0.3.0: Native Model Context Protocol (MCP) server for direct agent tool calling.

---

## Contributing

Review [CONTRIBUTING.md](CONTRIBUTING.md) for local testing instructions and code standards.

---

## License

[MIT](LICENSE) © Contributors
