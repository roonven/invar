# invar

[English](README.md) | **Bahasa Indonesia**

> **Prompt mudah diabaikan. Kunci aturan repo kamu di tempat yang agen AI tidak bisa lupakan atau lewati.**
> Cegah *drift*, tebak-tebakan, dan *slop* ikut masuk ke repo. Tata **pola kode**, **kontrak API/runtime**, dan **kebijakan tata kelola** dalam satu file di git (`.invar/invariants.json`) — zero dependency, fail-closed, supaya halusinasi tidak pernah lolos jadi "aman" di Claude Code, OpenAI Codex, OpenCode, Google Antigravity, Cursor, Windsurf, Aider, GitHub Copilot, dan Gemini CLI.

[![CI](https://github.com/roonven/invar/actions/workflows/ci.yml/badge.svg)](https://github.com/roonven/invar/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/roonven/invar)](https://github.com/roonven/invar/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node.js >=18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)
![Dependencies: Zero](https://img.shields.io/badge/Dependencies-Zero-success.svg)

<p align="center">
  <img src="./assets/invar-mascot.jpg" alt="invar mascot" width="220" />
</p>

## Kenapa "invar"?

Dalam ilmu material, **Invar** adalah paduan nikel-besi dengan koefisien muai panas mendekati nol. Saat agen AI memodifikasi kode lintas sesi baru, `.invar/invariants.json` menahan aturan yang sudah dikunci agar tidak ikut bergeser dari ingatan chat.

## Cara Kerja (3 Tingkat, Fail-Closed)

1. **Tier 1 (`ACTIVE_CODE_LINTER`)** — `--pattern "<regex>"`: pemindaian regex baris-per-baris di file teks tanpa skrip eksternal.
2. **Tier 2 (`RUNTIME_FAIL_CLOSED_GUARD`)** — `--check "<cmd>"`: menjalankan perintah tes yang wajib keluar dengan exit `0`.
3. **Tier 3 (`WORKFLOW_GOVERNANCE_POLICY`)** — daftar periksa tata kelola manual di dalam ledger.

### Protokol 3 Exit Code

- **Exit `0` (`PASS`)** — semua invarian terpenuhi.
- **Exit `1` (`VIOLATION`)** — ada aturan terlanggar; menghentikan CI atau commit hook.
- **Exit `2` (`FAIL-CLOSED ERROR`)** — ledger hilang/rusak, regex tidak valid, perintah tidak dikenal, atau error eksekusi. Berhenti langsung agar tidak ada lolos palsu.

## Mulai Cepat

`invar` belum dipublikasikan ke npm. Jalankan langsung dari GitHub lewat `npx`:

```bash
# 1. Inisialisasi ledger .invar/invariants.json
npx github:roonven/invar init

# 2. Kunci aturan regex baris-per-baris (Tier 1)
npx github:roonven/invar lock "Jangan pakai readFileSync di route server" --pattern "fs\.readFileSync" --tag "perf"

# 3. Kunci aturan perintah tes (Tier 2)
npx github:roonven/invar lock "Kontrak API harus lulus tes" --check "npm run test:contract" --tag "api"

# 4. Kunci kebijakan tata kelola (Tier 3)
npx github:roonven/invar lock "Wajib review manusia untuk perubahan auth" --tier policy --tag "gov"

# 5. Audit seluruh kode (atau tambahkan --json untuk agen AI / CI)
npx github:roonven/invar check
npx github:roonven/invar check --json

# 6. Verifikasi 1 aturan spesifik atau cari berdasarkan kata kunci
npx github:roonven/invar verify INV-001
npx github:roonven/invar query perf

# 6. Lihat seluruh invarian terkunci
npx github:roonven/invar list

# 7. Kelola Git pre-commit hook
npx github:roonven/invar hook install
npx github:roonven/invar hook uninstall
```

> **Catatan `hook install`:** Skrip `.git/hooks/pre-commit` saat ini memanggil `npx invar check`. Sebelum paket terbit di npm, ubah baris tersebut menjadi `npx github:roonven/invar check` atau `node /path/ke/invar/bin/invar.mjs check`.

## Integrasi Agen (Standar 2026)

- **Universal (`AGENTS.md`)** — untuk **OpenAI Codex**, **OpenCode**, dan **Google Antigravity**.
- **Claude Code** — `CLAUDE.md`.
- **Cursor** — `.cursor/rules/invar.mdc` (`alwaysApply: true`).
- **Windsurf** — `.windsurf/rules/invar.md`.
- **Google Antigravity** (split rule) — `.agents/rules/invar.md` (frontmatter `trigger: always_on`).
- **OpenCode** (config) — `opencode.json` (`"instructions": ["AGENTS.md"]`).
- **GitHub Copilot** — `.github/copilot-instructions.md` & **Gemini CLI** — `GEMINI.md`.

Contoh instruksi singkat yang bisa ditempel di file aturan di atas:

```markdown
# Repository Guidelines
Before concluding any task or committing changes, run:
- `npx github:roonven/invar check --json`
Fix any invariant failure (exit 1) or engine error (exit 2) before finishing.
```

## Lisensi

[MIT](LICENSE) © roonven

## Fitur Workflow v0.3.0

Membuat aturan agen secara idempoten (aman dijalankan ulang dengan marker `<!-- invar:start -->` / `<!-- invar:end -->`) serta opsional file skill:

```bash
# Buat file aturan agen spesifik atau semua target
invar init --agent codex,claude,cursor
invar init --agent all --skill

# Cek versi CLI
invar --version

# Pasang smart pre-commit hook (lokal -> global -> CLI aktif -> fallback GitHub)
invar hook install

# Hapus hook secara aman (menolak Exit 2 jika hook bukan milik invar)
invar hook uninstall
```

### Benchmark (Dapat Direproduksi)

Jalankan secara lokal dengan `npm run bench` (`node bench/run.mjs`, 3 rule pattern pada file `.js`):

| File | Runs (ms) | Median (ms) | Environment |
| --- | --- | --- | --- |
| 100 | 28.2, 30.4, 31 | 30.4 | Node v22.23.3 (linux x64) |
| 500 | 32.3, 34.9, 35.8 | 34.9 | Node v22.23.3 (linux x64) |

Angka di atas bergantung pada CPU, filesystem, dan jumlah rule.
