# invar

[English](README.md) | **Bahasa Indonesia**

> **Agen AI kamu bereskan bug hari ini. *Minggu depan, dia rusak lagi secara diam-diam.***  
> `invar` mengunci aturan yang sudah teruji ke **ledger invarian *zero-dependency* & *fail-closed*** untuk Claude Code, Cursor, Aider, dan Windsurf.

**3 masalah yang langsung dikunci:**
- **Regresi diam-diam** — *aturan terlanggar langsung memblokir commit (Exit `1`).*
- **Lupa konteks (*prompt drift*)** — *aturan hidup di `.invar/invariants.json`, bukan ingatan chat.*
- **Lolos palsu** — *regex error atau skrip gagal langsung dihentikan (Exit `2`, fail-closed).*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Runtime: Node.js](https://img.shields.io/badge/Runtime-Node_>=18-brightgreen.svg)](#)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-success.svg)](#)
[![Version: v0.2.0](https://img.shields.io/badge/Version-v0.2.0-brightgreen.svg)](#)
[![CI Status](https://img.shields.io/badge/CI-Passing-brightgreen.svg)](#)

<p align="center">
  <img src="./assets/invar-mascot.jpg" alt="In-Gu — The Invar Sentinel" width="280" />
  <br />
  <b>In-Gu (GOWV-36)</b> &mdash; <i>The Invar Sentinel &amp; Clockwork Guardian</i>
</p>

## Kenapa "Invar"?

Dalam ilmu material, **Invar** adalah paduan nikel-besi temuan peraih Nobel **Charles Édouard Guillaume**. Ciri khasnya satu: **koefisien muai panas mendekati nol** — kena panas tinggi sekalipun, bentuknya *tidak melenceng*.

`invar` membawa prinsip fisik itu ke repo kamu: **saat agen AI memodifikasi ribuan baris kode secara probabilistik, aturan yang sudah dikunci menolak bergeser.**

## 3 Tingkat Penegakan (*Fail-Closed Ratchet*)

1. **Tier 1 — `ACTIVE_CODE_LINTER` (`--pattern "<regex>"`)**: *scan regex baris-per-baris* tanpa perlu skrip tes eksternal.
2. **Tier 2 — `RUNTIME_FAIL_CLOSED_GUARD` (`--check "<cmd>"`)**: menjalankan perintah tes yang wajib keluar dengan **Exit `0`**.
3. **Tier 3 — `WORKFLOW_GOVERNANCE_POLICY` (`--tier policy`)**: daftar periksa manual sebelum *merge* PR.

## Protokol 3 Exit Code

- **Exit `0` (`PASS`)** — *semua invarian terpenuhi.*
- **Exit `1` (`VIOLATION`)** — *ada aturan terlanggar, gerbang menghentikan commit/CI.*
- **Exit `2` (`FAIL-CLOSED ERROR`)** — *ledger rusak, regex tidak valid, atau error eksekusi. Tidak ada lolos palsu.*

## Mulai Cepat

```bash
# 1. Inisialisasi ledger .invar/invariants.json
npx invar init

# 2. Kunci aturan regex (Tier 1)
npx invar lock "Jangan pakai readFileSync di route server" --pattern "fs\.readFileSync" --tag "perf"

# 3. Kunci aturan perintah tes (Tier 2)
npx invar lock "Kontrak API harus lulus tes" --check "npm run test:contract" --tag "api"

# 4. Pasang pre-commit hook otomatis
npx invar hook install

# 5. Audit seluruh kode (atau tambahkan --json untuk agen AI / CI)
npx invar check
npx invar check --json

# 6. Verifikasi 1 aturan spesifik atau cari berdasarkan kata kunci
npx invar verify INV-001
npx invar query perf
```

## Lisensi

[MIT](LICENSE) © Contributors
