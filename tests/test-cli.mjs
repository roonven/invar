import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');

const testDir = path.resolve(packageRoot, 'temp-test-sandbox');
const binPath = path.resolve(packageRoot, 'bin', 'invar.mjs');

console.log('[TEST] Starting invar v0.3.0 automated test suite (14 checks)...');

if (fs.existsSync(testDir)) {
  fs.rmSync(testDir, { recursive: true, force: true });
}
fs.mkdirSync(testDir, { recursive: true });

function run(cmd, opts = {}) {
  return execSync(cmd, { cwd: testDir, stdio: 'pipe', ...opts }).toString();
}

try {
  // 1. Test Init
  console.log('[TEST] 1. Testing `invar init`...');
  run('node "' + binPath + '" init');
  if (!fs.existsSync(path.join(testDir, '.invar', 'invariants.json'))) {
    throw new Error('invariants.json was not created');
  }

  // 2. Test Lock (GUARD)
  console.log('[TEST] 2. Testing `invar lock` (RUNTIME GUARD)...');
  run('node "' + binPath + '" lock "Rule 1: Always exit 0" --check "node --version" --tag api');

  // 3. Test Lock (LINTER Pattern)
  console.log('[TEST] 3. Testing `invar lock` (CODE LINTER pattern)...');
  run('node "' + binPath + '" lock "Rule 2: No forbidden token" --pattern "FORBIDDEN_SECRET" --tag sec');

  // 4. Test Check (PASS)
  console.log('[TEST] 4. Testing `invar check` (expecting PASS, exit 0)...');
  const checkOut = run('node "' + binPath + '" check');
  if (!checkOut.includes('AUDIT PASSED')) {
    throw new Error('Check did not pass as expected');
  }

  // 5. Test Check JSON
  console.log('[TEST] 5. Testing `invar check --json`...');
  const jsonOut = run('node "' + binPath + '" check --json');
  const parsed = JSON.parse(jsonOut);
  if (parsed.status !== 'PASS' || parsed.total !== 2) {
    throw new Error('JSON output format mismatch');
  }

  // 6. Test Verify single ID
  console.log('[TEST] 6. Testing `invar verify INV-001`...');
  const verifyOut = run('node "' + binPath + '" verify INV-001');
  if (!verifyOut.includes('[PASS]')) {
    throw new Error('Targeted verify failed');
  }

  // 7. Test Query
  console.log('[TEST] 7. Testing `invar query sec`...');
  const queryOut = run('node "' + binPath + '" query sec');
  if (!queryOut.includes('INV-002')) {
    throw new Error('Query failed to find INV-002');
  }

  // 8. Test LINTER Violation (Exit 1)
  console.log('[TEST] 8. Testing LINTER violation detection (expecting Exit 1)...');
  fs.writeFileSync(path.join(testDir, 'leak.js'), 'const key = "FORBIDDEN_SECRET";');
  let caughtViolation = false;
  try {
    run('node "' + binPath + '" check');
  } catch (err) {
    if (err.status === 1) caughtViolation = true;
  }
  if (!caughtViolation) {
    throw new Error('Linter violation was not caught with Exit Code 1!');
  }
  fs.unlinkSync(path.join(testDir, 'leak.js'));

  // 9. Test Fail-Closed Guard (Exit 2)
  console.log('[TEST] 9. Testing Fail-Closed error on unknown command (expecting Exit 2)...');
  let caughtFailClosed = false;
  try {
    run('node "' + binPath + '" non_existent_command');
  } catch (err) {
    if (err.status === 2) caughtFailClosed = true;
  }
  if (!caughtFailClosed) {
    throw new Error('Fail-closed mechanism did not return Exit Code 2!');
  }

  // 10. Test --version
  console.log('[TEST] 10. Testing `--version`...');
  const verOut = run('node "' + binPath + '" --version').trim();
  if (verOut !== '0.3.0') {
    throw new Error('Expected version 0.3.0, got ' + verOut);
  }

  // 11. Test init --agent + --skill (idempotent)
  console.log('[TEST] 11. Testing `invar init --agent claude,cursor,codex --skill` (idempotent)...');
  run('node "' + binPath + '" init --agent claude,cursor,codex --skill');
  run('node "' + binPath + '" init --agent claude,cursor,codex --skill');
  const claudeTxt = fs.readFileSync(path.join(testDir, 'CLAUDE.md'), 'utf8');
  if ((claudeTxt.match(/<!-- invar:start -->/g) || []).length !== 1) {
    throw new Error('Idempotent marker duplicated in CLAUDE.md');
  }
  if (!fs.existsSync(path.join(testDir, '.cursor', 'rules', 'invar.mdc'))) {
    throw new Error('Cursor rule file not created');
  }
  if (!fs.existsSync(path.join(testDir, 'AGENTS.md'))) {
    throw new Error('AGENTS.md not created');
  }
  if (!fs.existsSync(path.join(testDir, '.agents', 'skills', 'invar', 'SKILL.md'))) {
    throw new Error('SKILL.md not created');
  }

  // 12. Test hook install & safe uninstall
  console.log('[TEST] 12. Testing `invar hook install` & safe `uninstall`...');
  fs.mkdirSync(path.join(testDir, '.git', 'hooks'), { recursive: true });
  const hookPath = path.join(testDir, '.git', 'hooks', 'pre-commit');
  run('node "' + binPath + '" hook install');
  const hookBody = fs.readFileSync(hookPath, 'utf8');
  if (!hookBody.includes('# invar deterministic pre-commit guard')) {
    throw new Error('Hook marker missing');
  }
  if (!hookBody.includes('./node_modules/.bin/invar')) {
    throw new Error('Hook should check local node_modules/.bin/invar first');
  }
  run('node "' + binPath + '" hook uninstall');
  if (fs.existsSync(hookPath)) {
    throw new Error('Managed hook was not uninstalled');
  }
  fs.writeFileSync(hookPath, '#!/bin/sh\necho custom user hook\n', { mode: 0o755 });
  let refusedDelete = false;
  try {
    run('node "' + binPath + '" hook uninstall');
  } catch (err) {
    if (err.status === 2) refusedDelete = true;
  }
  if (!refusedDelete || !fs.existsSync(hookPath)) {
    throw new Error('Uninstall deleted an unmanaged custom hook!');
  }

  // 13. Test corrupted ledger (Exit 2)
  console.log('[TEST] 13. Testing corrupted ledger fail-closed (Exit 2)...');
  const ledgerPath = path.join(testDir, '.invar', 'invariants.json');
  const backupLedger = fs.readFileSync(ledgerPath, 'utf8');
  fs.writeFileSync(ledgerPath, '{broken json', 'utf8');
  let caughtCorrupt = false;
  try {
    run('node "' + binPath + '" check');
  } catch (err) {
    if (err.status === 2) caughtCorrupt = true;
  }
  fs.writeFileSync(ledgerPath, backupLedger, 'utf8');
  if (!caughtCorrupt) {
    throw new Error('Corrupted ledger did not exit 2');
  }

  // 14. Test malformed regex (Exit 2)
  console.log('[TEST] 14. Testing malformed regex fail-closed (Exit 2)...');
  const ledgerObj = JSON.parse(backupLedger);
  ledgerObj.invariants.push({
    id: 'INV-999',
    rule: 'Broken regex',
    tag: 'test',
    tier: 'ACTIVE_CODE_LINTER',
    pattern: '[unclosed(',
    status: 'LOCKED',
    locked_at: new Date().toISOString()
  });
  fs.writeFileSync(ledgerPath, JSON.stringify(ledgerObj, null, 2), 'utf8');
  let caughtRegex = false;
  try {
    run('node "' + binPath + '" check');
  } catch (err) {
    if (err.status === 2) caughtRegex = true;
  }
  if (!caughtRegex) {
    throw new Error('Malformed regex did not exit 2');
  }

  console.log('\n[PASS] All 14/14 invar v0.3.0 checks passed!\n');
} finally {
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
}
