#!/usr/bin/env node

/**
 * invar (v0.2.1) — Zero-drift invariant ledger for AI coding agents
 * Grounded in 3-Tier Deterministic Enforcement Architecture
 * Zero-dependency CLI for Claude Code, Cursor, Aider, and Windsurf
 * License: MIT
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import process from 'node:process';

const INVAR_DIR = '.invar';
const LEDGER_FILE = path.join(INVAR_DIR, 'invariants.json');

const TEXT_EXTS = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx',
  '.json', '.yaml', '.yml', '.md', '.txt',
  '.py', '.rs', '.go', '.html', '.css', '.bat', '.sh'
]);

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.invar', 'dist', 'build', 'temp-test-sandbox', '.venv-tools'
]);

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadLedger() {
  if (!fs.existsSync(LEDGER_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(LEDGER_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[invar] FAIL-CLOSED (Exit 2): Error parsing ledger:', err.message);
    process.exit(2);
  }
}

function saveLedger(data) {
  ensureDir(INVAR_DIR);
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function scanDirFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) {
        scanDirFiles(path.join(dir, entry.name), fileList);
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (TEXT_EXTS.has(ext)) {
        fileList.push(path.join(dir, entry.name));
      }
    }
  }
  return fileList;
}

function runLinterScan(patternStr, targetDir = '.') {
  let regex;
  try {
    regex = new RegExp(patternStr, 'g');
  } catch (err) {
    return { error: 'Invalid regex pattern: ' + err.message };
  }

  const files = scanDirFiles(targetDir);
  const findings = [];

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (regex.test(lines[i])) {
          findings.push({
            file: path.relative(targetDir, file).replace(/\\/g, '/'),
            line: i + 1,
            text: lines[i].trim()
          });
          regex.lastIndex = 0;
        }
      }
    } catch {
      // Skip unreadable files
    }
  }
  return { findings };
}

function printHelp() {
  console.log(`
invar (v0.2.1) — Zero-drift Invariant Ledger & Enforcement Engine

Usage:
  invar init                      Initialize .invar/ ledger in this project
  invar lock "<rule>" [options]   Lock an immutable invariant
  invar check [options]           Audit all invariants against the codebase
  invar verify <id>               Audit a single specific invariant by ID
  invar query <keyword>           Search invariants by rule text or tag
  invar list | status             Display structured dashboard of active invariants
  invar hook [install|uninstall]  Manage Git pre-commit hook automatically

Options for 'lock':
  --check "<cmd>"                 RUNTIME GUARD: Shell command that must exit 0
  --pattern "<regex>"             CODE LINTER: Regex pattern that must NOT be found in code
  --tier <guard|linter|policy>    Enforcement tier (default: guard or linter)
  --tag "<category>"              Tag / domain category (default: 'general')

Options for 'check':
  --json                          Pipe-safe JSON diagnostic output for CI / AI agents

Exit Codes (Fail-Closed Architecture):
  0: PASS (All invariants satisfied)
  1: VIOLATION (One or more invariants breached)
  2: CONFIG / ENGINE ERROR (Corrupted ledger, invalid regex, execution failure)
`);
}

function cmdInit() {
  if (fs.existsSync(LEDGER_FILE)) {
    console.log('[invar] Ledger already exists at ' + LEDGER_FILE);
    return;
  }
  const initial = {
    version: '0.2.0',
    description: 'Deterministic project invariants locked to prevent agent regression',
    created_at: new Date().toISOString(),
    invariants: []
  };
  saveLedger(initial);
  console.log('[invar] Initialized empty invariant ledger at ' + LEDGER_FILE);
  console.log('[invar] Tip: Use `invar lock "<rule>" --check "<cmd>"` or `--pattern "<regex>"` to lock your first rule.');
}

function cmdLock(args) {
  const ledger = loadLedger();
  if (!ledger) {
    console.error('[invar] FAIL-CLOSED (Exit 2): Ledger not initialized. Run `invar init` first.');
    process.exit(2);
  }

  const ruleText = args[0];
  if (!ruleText || ruleText.startsWith('--')) {
    console.error('[invar] Error: Invariant rule description is required.');
    console.error('Usage: invar lock "<rule description>" [--check "<cmd>"] [--pattern "<regex>"] [--tag "<cat>"]');
    process.exit(2);
  }

  let checkCmd = null;
  let patternStr = null;
  let tier = null;
  let tag = 'general';

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--check' && args[i + 1]) {
      checkCmd = args[i + 1];
      i++;
    } else if (args[i] === '--pattern' && args[i + 1]) {
      patternStr = args[i + 1];
      i++;
    } else if (args[i] === '--tier' && args[i + 1]) {
      tier = args[i + 1].toUpperCase();
      i++;
    } else if (args[i] === '--tag' && args[i + 1]) {
      tag = args[i + 1];
      i++;
    }
  }

  if (!tier) {
    if (patternStr) tier = 'ACTIVE_CODE_LINTER';
    else if (checkCmd) tier = 'RUNTIME_FAIL_CLOSED_GUARD';
    else tier = 'WORKFLOW_GOVERNANCE_POLICY';
  }

  const nextIndex = ledger.invariants.length + 1;
  const invId = 'INV-' + String(nextIndex).padStart(3, '0');

  const newInvariant = {
    id: invId,
    rule: ruleText,
    tier: tier,
    tag: tag,
    check_command: checkCmd,
    pattern: patternStr,
    status: 'LOCKED',
    locked_at: new Date().toISOString()
  };

  ledger.invariants.push(newInvariant);
  saveLedger(ledger);

  console.log('[invar] LOCKED Invariant ' + invId + ' [' + tier + ']: "' + ruleText + '"');
  if (patternStr) console.log('        Forbidden Pattern : ' + patternStr);
  if (checkCmd) console.log('        Runtime Command   : ' + checkCmd);
}

function evaluateInvariant(inv) {
  // 1. LINTER tier
  if (inv.pattern) {
    const res = runLinterScan(inv.pattern);
    if (res.error) {
      return { status: 'ERROR', exit_code: 2, message: res.error };
    }
    if (res.findings.length > 0) {
      return {
        status: 'FAIL',
        exit_code: 1,
        message: 'Forbidden pattern matched in ' + res.findings.length + ' location(s)',
        findings: res.findings
      };
    }
    return { status: 'PASS', exit_code: 0 };
  }

  // 2. GUARD tier
  if (inv.check_command) {
    try {
      execSync(inv.check_command, { stdio: 'pipe' });
      return { status: 'PASS', exit_code: 0 };
    } catch (err) {
      const output = err.stderr ? err.stderr.toString().trim() : (err.stdout ? err.stdout.toString().trim() : err.message);
      return {
        status: 'FAIL',
        exit_code: 1,
        message: 'Runtime command exited non-zero',
        output: output
      };
    }
  }

  // 3. POLICY tier (checklist)
  return { status: 'POLICY_MANUAL', exit_code: 0, message: 'Policy review required before PR merge' };
}

function cmdCheck(args) {
  const isJson = args.includes('--json');
  const ledger = loadLedger();
  if (!ledger) {
    if (isJson) {
      console.log(JSON.stringify({ status: 'ERROR', message: 'Ledger not found', exit_code: 2 }));
    } else {
      console.error('[invar] FAIL-CLOSED (Exit 2): Ledger not found. Run `invar init`.');
    }
    process.exit(2);
  }

  let violations = 0;
  let errors = 0;
  const results = [];

  for (const inv of ledger.invariants) {
    const evalRes = evaluateInvariant(inv);
    results.push({
      id: inv.id,
      rule: inv.rule,
      tier: inv.tier || 'GUARD',
      tag: inv.tag,
      ...evalRes
    });

    if (evalRes.exit_code === 1) violations++;
    if (evalRes.exit_code === 2) errors++;
  }

  if (isJson) {
    const payload = {
      status: errors > 0 ? 'ERROR' : (violations > 0 ? 'FAIL' : 'PASS'),
      total: ledger.invariants.length,
      violations: violations,
      errors: errors,
      results: results
    };
    console.log(JSON.stringify(payload, null, 2));
    if (errors > 0) process.exit(2);
    if (violations > 0) process.exit(1);
    process.exit(0);
  }

  // Human Readable Format
  console.log('\n[invar] Auditing ' + ledger.invariants.length + ' invariant(s)...\n');
  for (const r of results) {
    if (r.status === 'PASS') {
      console.log('  [PASS] ' + r.id + ' (' + r.tier + '): ' + r.rule);
    } else if (r.status === 'POLICY_MANUAL') {
      console.log('  [NOTE] ' + r.id + ' (POLICY): ' + r.rule + ' (Checklist verification)');
    } else if (r.status === 'FAIL') {
      console.error('\n  [VIOLATION] ' + r.id + ' FAILED!');
      console.error('  Rule        : ' + r.rule);
      if (r.findings) {
        r.findings.slice(0, 3).forEach(f => console.error('  Location    : ' + f.file + ':' + f.line + ' -> ' + f.text));
        if (r.findings.length > 3) console.error('  ... and ' + (r.findings.length - 3) + ' more finding(s)');
      }
      if (r.output) console.error('  Exit Output : ' + r.output);
      console.error('--------------------------------------------------------');
    } else if (r.status === 'ERROR') {
      console.error('\n  [FAIL-CLOSED ERROR] ' + r.id + ': ' + r.message);
      console.error('--------------------------------------------------------');
    }
  }

  if (errors > 0) {
    console.error('\n[invar] AUDIT HALTED: ' + errors + ' configuration/engine error(s). (Exit 2)\n');
    process.exit(2);
  }

  if (violations > 0) {
    console.error('\n[invar] AUDIT FAILED: ' + violations + ' invariant violation(s) detected. (Exit 1)\n');
    process.exit(1);
  }

  console.log('\n[invar] AUDIT PASSED: All invariants satisfied. Zero regressions. (Exit 0)\n');
  process.exit(0);
}

function cmdVerify(args) {
  const targetId = args[0];
  if (!targetId) {
    console.error('[invar] Usage: invar verify <INV-ID>');
    process.exit(2);
  }

  const ledger = loadLedger();
  if (!ledger) {
    console.error('[invar] Ledger not found.');
    process.exit(2);
  }

  const inv = ledger.invariants.find(i => i.id.toUpperCase() === targetId.toUpperCase());
  if (!inv) {
    console.error('[invar] Unknown Invariant ID: ' + targetId + ' (Exit 2)');
    process.exit(2);
  }

  console.log('[invar] Verifying ' + inv.id + ': "' + inv.rule + '"...');
  const res = evaluateInvariant(inv);
  if (res.status === 'PASS') {
    console.log('[invar] [PASS] Invariant verified successfully.');
    process.exit(0);
  } else if (res.status === 'FAIL') {
    console.error('[invar] [VIOLATION] Invariant breached: ' + res.message);
    if (res.output) console.error(res.output);
    process.exit(1);
  } else {
    console.error('[invar] [ERROR] ' + (res.message || 'Execution error'));
    process.exit(2);
  }
}

function cmdQuery(args) {
  const keyword = (args[0] || '').toLowerCase();
  if (!keyword) {
    console.error('Usage: invar query <keyword>');
    process.exit(2);
  }

  const ledger = loadLedger();
  if (!ledger) {
    console.error('[invar] Ledger not found.');
    process.exit(2);
  }

  const matches = ledger.invariants.filter(i =>
    i.id.toLowerCase().includes(keyword) ||
    i.rule.toLowerCase().includes(keyword) ||
    i.tag.toLowerCase().includes(keyword) ||
    (i.tier && i.tier.toLowerCase().includes(keyword))
  );

  console.log('\nFound ' + matches.length + ' matching invariant(s) for "' + keyword + '":\n');
  matches.forEach(inv => {
    console.log('[' + inv.id + '] [' + (inv.tier || 'GUARD') + '] (' + inv.tag + ') ' + inv.rule);
  });
  console.log();
}

function cmdList() {
  const ledger = loadLedger();
  if (!ledger) {
    console.error('[invar] Ledger not initialized. Run `invar init`.');
    process.exit(2);
  }

  console.log('\n========================================================');
  console.log('   INVAR LEDGER — ACTIVE INVARIANTS (' + ledger.invariants.length + ')');
  console.log('========================================================\n');

  if (ledger.invariants.length === 0) {
    console.log('No invariants locked yet. Add one with: invar lock "<rule>"');
    return;
  }

  ledger.invariants.forEach((inv) => {
    console.log('[' + inv.id + '] [' + (inv.tier || 'GUARD') + '] (' + inv.tag + ')');
    console.log('  Rule    : ' + inv.rule);
    if (inv.pattern) console.log('  Pattern : ' + inv.pattern);
    if (inv.check_command) console.log('  Command : ' + inv.check_command);
    console.log('  Locked  : ' + inv.locked_at);
    console.log('--------------------------------------------------------');
  });
}

function cmdHook(args) {
  const action = args[0] || 'install';
  const gitDir = path.resolve('.git');
  if (!fs.existsSync(gitDir)) {
    console.error('[invar] FAIL-CLOSED (Exit 2): .git directory not found. Must run inside Git root.');
    process.exit(2);
  }

  const hooksDir = path.join(gitDir, 'hooks');
  ensureDir(hooksDir);
  const hookFile = path.join(hooksDir, 'pre-commit');

  if (action === 'install') {
    const hookScript = `#!/bin/sh\n# invar deterministic pre-commit guard\nnpx invar check\n`;
    fs.writeFileSync(hookFile, hookScript, { mode: 0o755 });
    console.log('[invar] Git pre-commit hook installed at ' + hookFile);
    console.log('[invar] Coding agents and developers are now blocked from committing invariant regressions.');
  } else if (action === 'uninstall') {
    if (fs.existsSync(hookFile)) {
      fs.unlinkSync(hookFile);
      console.log('[invar] Git pre-commit hook uninstalled.');
    } else {
      console.log('[invar] No pre-commit hook found to uninstall.');
    }
  } else {
    console.error('[invar] Unknown hook action: ' + action + '. Use `install` or `uninstall`.');
    process.exit(2);
  }
}

// Main CLI router
const [,, command, ...args] = process.argv;

switch (command) {
  case 'init':
    cmdInit();
    break;
  case 'lock':
    cmdLock(args);
    break;
  case 'check':
    cmdCheck(args);
    break;
  case 'verify':
    cmdVerify(args);
    break;
  case 'query':
  case 'find':
    cmdQuery(args);
    break;
  case 'hook':
    cmdHook(args);
    break;
  case 'list':
  case 'status':
    cmdList();
    break;
  case '--help':
  case '-h':
  case 'help':
  case undefined:
    printHelp();
    break;
  default:
    console.error('[invar] Unknown command: ' + command);
    printHelp();
    process.exit(2);
}
