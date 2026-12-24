# Changelog

All notable changes to the `invar` project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.2.0] - 2026-10-25

### Added
- **3-Tier Enforcement Architecture**:
  - `ACTIVE_CODE_LINTER`: In-process regex pattern scanning (`--pattern "<regex>"`) to ban forbidden code patterns across all project files without requiring external scripts.
  - `RUNTIME_FAIL_CLOSED_GUARD`: Deterministic shell command check (`--check "<cmd>"`).
  - `WORKFLOW_GOVERNANCE_POLICY`: Manual checklist/governance policy gate.
- **Fail-Closed 3-State Exit Code Protocol**:
  - `Exit 0`: PASS (All invariants satisfied).
  - `Exit 1`: VIOLATION (Hard gate; invariant breached by agent/developer).
  - `Exit 2`: CONFIG / ENGINE ERROR (Fail-closed; catches malformed regex, corrupted ledger, or execution errors).
- **Targeted Rule Verification**: `invar verify <INV-ID>` to audit single specific rules in milliseconds.
- **Pipe-Safe Structured JSON**: `invar check --json` for direct, frictionless integration with CI pipelines and autonomous AI agents.
- **Automated Git Hook Management**: `invar hook install` / `invar hook uninstall` to set up `.git/hooks/pre-commit` in 1 second.
- **Keyword Invariant Search**: `invar query <keyword>` to filter rules by domain, tag, or text.

### Changed
- Upgraded automated test suite to 9-point verification matrix (`tests/test-cli.mjs`).

---

## [0.1.0] - 2026-10-21

### Added
- Initial canonical architecture and zero-dependency CLI runner (`bin/invar.mjs`).
- Core commands: `init`, `lock`, `check`, `list`.
- Basic automated testing harness.
