import fs from 'node:fs';
import path from 'node:path';
import { execSync, execFileSync } from 'node:child_process';
import process from 'node:process';

import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');

const testDir = path.resolve(packageRoot, 'temp-test-sandbox');
const binPath = path.resolve(packageRoot, 'bin', 'invar.mjs');

console.log('[TEST] Starting invar v0.2.0 automated test suite...');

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
  execFileSync(process.execPath, [binPath, "lock", "Rule 1: Always exit 0", "--check", 'node -e "process.exit(0)"', "--tag", "api"], { cwd: testDir, stdio: "pipe" });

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

  console.log('\n[PASS] All invar v0.2.0 test suites completed with 100% success!\n');
} finally {
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
}
