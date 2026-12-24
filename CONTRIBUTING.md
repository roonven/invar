# Contributing to `invar`

We welcome contributions from the open-source community. Please adhere to these guidelines to ensure code quality and stability.

## Development Setup

1. Fork and clone the repository.
2. Verify you have Node.js >= 18 installed:
   ```bash
   node --version
   ```
3. Run the automated test suite:
   ```bash
   node tests/test-cli.mjs
   ```

## Design Philosophy

Before submitting a Pull Request, keep our core principles in mind:
- **Zero External Dependencies**: The core CLI must remain runnable without heavy npm dependencies. Use native Node.js APIs (`node:fs`, `node:path`, `node:child_process`).
- **Deterministic Outcomes**: Invariant checks must be falsifiable and binary (exit code 0 vs non-zero). Avoid fuzzy logic or probabilistic scoring in the execution path.
- **Fast Execution**: Commands must execute in milliseconds to prevent stalling agent workflows.

## Submitting Pull Requests

1. Create a feature branch: `git checkout -b feat/your-feature`.
2. Add or update tests in `tests/test-cli.mjs`.
3. Ensure all tests pass.
4. Submit a Pull Request with a clear description of the problem solved.
