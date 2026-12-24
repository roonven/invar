# invar

**English** | [Bahasa Indonesia](README.id.md)

> **Prompts get ignored. Lock your repo's rules where AI coding agents can't forget or bypass them.**
> Stop drift, guesswork, and AI slop from shipping. Keep **code patterns**, **API/runtime contracts**, and **governance policies** structured in one git-tracked file (`.invar/invariants.json`) — zero dependencies, fail-closed, so hallucinations never pass as green across Claude Code, OpenAI Codex, OpenCode, Google Antigravity, Cursor, Windsurf, Aider, GitHub Copilot, and Gemini CLI.

[![CI](https://github.com/roonven/invar/actions/workflows/ci.yml/badge.svg)](https://github.com/roonven/invar/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/roonven/invar)](https://github.com/roonven/invar/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node.js >=18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)
![Dependencies: Zero](https://img.shields.io/badge/Dependencies-Zero-success.svg)

<p align="center">
  <img src="./assets/invar-mascot.jpg" alt="invar mascot" width="220" />
</p>

## Why "invar"?

In materials science, **Invar** is a nickel-iron alloy known for a near-zero coefficient of thermal expansion. When coding agents modify a codebase across fresh sessions and shrinking context windows, `.invar/invariants.json` acts as a local ratchet: locked rules stay enforced outside chat memory.

## How It Works (3 Tiers, Fail-Closed)

1. **Tier 1 (`ACTIVE_CODE_LINTER`)** — `--pattern "<regex>"`: line-level regex scan across text files (no external test script required).
2. **Tier 2 (`RUNTIME_FAIL_CLOSED_GUARD`)** — `--check "<cmd>"`: runs a shell verification command that must exit `0`.
3. **Tier 3 (`WORKFLOW_GOVERNANCE_POLICY`)** — manual governance checklist entry recorded in the ledger.

### Three-State Exit Codes

- **Exit `0` (`PASS`)** — all checked invariants passed.
- **Exit `1` (`VIOLATION`)** — at least one invariant failed; blocks CI or commit hooks.
- **Exit `2` (`FAIL-CLOSED ERROR`)** — missing/corrupted ledger, invalid regex, unknown command, or execution error. Stops immediately instead of silently passing.

## Quickstart

`invar` is not published on npm yet. Run it directly from GitHub with `npx`:

```bash
# 1. Initialize .invar/invariants.json
npx github:roonven/invar init

# 2. Lock a line-level regex rule (Tier 1)
npx github:roonven/invar lock "No synchronous file reads in routes" --pattern "fs\.readFileSync" --tag "perf"

# 3. Lock a runtime test command (Tier 2)
npx github:roonven/invar lock "Contract tests must pass" --check "npm run test:contract" --tag "api"

# 4. Lock a governance policy (Tier 3)
npx github:roonven/invar lock "Require human review on auth changes" --tier policy --tag "gov"

# 5. Run full check (or structured JSON for agents/CI)
npx github:roonven/invar check
npx github:roonven/invar check --json

# 6. Verify one rule or search by keyword/tag
npx github:roonven/invar verify INV-001
npx github:roonven/invar query perf

# 6. List all locked invariants
npx github:roonven/invar list

# 7. Manage Git pre-commit hook
npx github:roonven/invar hook install
npx github:roonven/invar hook uninstall
```

> **Note on `hook install`:** The generated `.git/hooks/pre-commit` script currently invokes `npx invar check`. Until `invar` is published to npm, replace that line with `npx github:roonven/invar check` or `node /path/to/invar/bin/invar.mjs check`.

## Comparison

| Feature | Vector Memory | Prompt Rules | invar v0.2.1 |
|---|---|---|---|
| Enforcement | Advisory | Advisory | Hard gate (exit code) |
| Check type | Similarity | Token recall | Regex & shell cmd |
| Fail-closed | No | No | Exit `2` on errors |
| Runtime | External API | LLM context | Local Node `>=18` |
| Dependencies | Varies | None | Zero |

## Agent Integration (2026 Conventions)

Use one short rule pointing your agent at `invar check --json`.

### Universal: `AGENTS.md` (OpenAI Codex, OpenCode, Google Antigravity)

```markdown
# Repository Guidelines
Before concluding any task or committing changes, run:
- `npx github:roonven/invar check --json`
Fix any invariant failure (exit 1) or engine error (exit 2) before finishing.
```

### Claude Code: `CLAUDE.md`

```markdown
# Repository Guidelines
Before finishing a task or opening a commit, run:
- `npx github:roonven/invar check --json`
Do not commit if exit code is non-zero.
```

### Cursor: `.cursor/rules/invar.mdc`

```markdown
---
description: Verify locked repository invariants before finishing edits
alwaysApply: true
---
Run `npx github:roonven/invar check --json` before concluding a task or committing.
```

### Windsurf: `.windsurf/rules/invar.md`

```markdown
# Invariant Check
Before finishing a task or committing, run `npx github:roonven/invar check --json`.
Resolve any exit code 1 or 2 before reporting completion.
```

### Google Antigravity: `.agents/rules/invar.md`

```markdown
---
trigger: always_on
---
Run `npx github:roonven/invar check --json` before concluding a task or committing.
Resolve any non-zero exit code before finishing.
```

### OpenCode: `opencode.json`

```json
{
  "instructions": ["AGENTS.md"]
}
```

### GitHub Copilot & Gemini CLI

- **GitHub Copilot:** add the same instruction to `.github/copilot-instructions.md`.
- **Gemini CLI:** add the same instruction to `GEMINI.md`.

## Roadmap

- [x] `v0.1.0` — Canonical invariant schema, CLI runner, and regression gating.
- [x] `v0.2.0` — 3-tier enforcement, fail-closed exit `2`, targeted `verify`, `query`, and hook manager.
- [x] `v0.2.1` — Accurate `npx github:` quickstart, 2026 multi-agent guides (`AGENTS.md`, Codex, OpenCode, Antigravity, Cursor `.mdc`, Windsurf `.md`), live CI badge, and compact mobile README.
- [ ] `v0.3.0` — Public npm publish with provenance, reproducible benchmark script, and MCP server integration.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local testing instructions. Run `npm test` before submitting a PR.

## License

[MIT](LICENSE) © roonven

## v0.3.0 Workflow Features

Scaffold idempotent agent rules (safe to re-run via `<!-- invar:start -->` / `<!-- invar:end -->` markers) and an optional skill file:

```bash
# Scaffold rules for specific agents or all supported agent files
invar init --agent codex,claude,cursor
invar init --agent all --skill

# Print CLI version
invar --version

# Install smart pre-commit hook (local -> global -> current CLI -> GitHub fallback)
invar hook install

# Safely remove only hooks managed by invar (exits 2 on unmanaged custom hooks)
invar hook uninstall
```

### Benchmark (Reproducible)

Run locally with `npm run bench` (`node bench/run.mjs`, 3 pattern rules across generated `.js` files):

| Files | Runs (ms) | Median (ms) | Environment |
| --- | --- | --- | --- |
| 100 | 28.2, 30.4, 31 | 30.4 | Node v22.23.3 (linux x64) |
| 500 | 32.3, 34.9, 35.8 | 34.9 | Node v22.23.3 (linux x64) |

Results vary by CPU, filesystem, and rule count.
