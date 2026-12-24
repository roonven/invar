import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const binPath = path.resolve(__dirname, '..', 'bin', 'invar.mjs');

function bench(fileCount, runs = 3) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'invar-bench-'));
  try {
    for (let i = 0; i < fileCount; i++) {
      fs.writeFileSync(
        path.join(tmp, `mod_${i}.js`),
        `export function fn_${i}(x) { return x + ${i}; }\n`,
        'utf8'
      );
    }
    execSync(`node "${binPath}" init`, { cwd: tmp, stdio: 'pipe' });
    execSync(`node "${binPath}" lock "No eval" --pattern "\\beval\\s*\\(" --tag sec`, { cwd: tmp, stdio: 'pipe' });
    execSync(`node "${binPath}" lock "No sync fs" --pattern "fs\\.readFileSync" --tag perf`, { cwd: tmp, stdio: 'pipe' });
    execSync(`node "${binPath}" lock "No debugger" --pattern "\\bdebugger\\b" --tag lint`, { cwd: tmp, stdio: 'pipe' });

    const times = [];
    for (let r = 0; r < runs; r++) {
      const t0 = performance.now();
      execSync(`node "${binPath}" check --json`, { cwd: tmp, stdio: 'pipe' });
      times.push(Number((performance.now() - t0).toFixed(1)));
    }
    times.sort((a, b) => a - b);
    const median = times[Math.floor(times.length / 2)];
    console.log(JSON.stringify({ files: fileCount, rules: 3, runs_ms: times, median_ms: median }));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

console.log(`invar benchmark | Node ${process.version} | ${process.platform} ${process.arch}`);
bench(100, 3);
bench(500, 3);
