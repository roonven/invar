# Blueprint: `invar` (v0.2.0)

> **Category**: Developer Tool / AI Coding Agent Guardrail  
> **License Target**: MIT (Open Source)  
> **Architecture**: 3-Tier Deterministic Fail-Closed Invariant Engine

---

## 1. First-Principles Problem Analysis

### Problem Statement
Saat menggunakan coding agent (Claude Code, Cursor, Aider, Windsurf):
1. **Regresi Berulang**: Agen memperbaiki bug A hari ini. Tiga hari kemudian pada sesi baru, agen menyentuh file yang sama dan membangkitkan kembali bug A.
2. **Kegagalan Solusi Memori Probabilistik**: Tool berbasis RAG hanya mencocokkan kemiripan teks, tidak bisa menegakkan aturan biner (benar/salah).
3. **Instruction Drift**: Aturan prompt panjang diabaikan saat context window mulai sesak.

### Filosofi Nama "Invar"
Diambil dari **Invar Alloy** (paduan nikel-besi pemenang Hadiah Nobel Fisika 1920) yang memiliki **koefisien muai termal mendekati nol**. Ketika basis kode dipanaskan oleh inferensi AI, aturan Invar tidak akan pernah memuai atau melenceng (*zero-drift*).

---

## 2. Tiga Tingkat Penegakan (3-Tier Enforcement)

1. **Tier 1: `ACTIVE_CODE_LINTER` (`--pattern "<regex>"`)**
   - Pemindaian regex in-process langsung terhadap seluruh file teks di proyek.
   - Tanpa perlu membuat skrip tes eksternal.
2. **Tier 2: `RUNTIME_FAIL_CLOSED_GUARD` (`--check "<cmd>"`)**
   - Eksekusi perintah tes shell mandiri yang wajib mengembalikan exit code 0.
3. **Tier 3: `WORKFLOW_GOVERNANCE_POLICY` (`--tier policy`)**
   - Aturan tata kelola / checklist yang wajib diverifikasi sebelum merge.

---

## 3. Protokol Exit Code Fail-Closed

- `Exit 0`: PASS (Semua invariant terpenuhi).
- `Exit 1`: VIOLATION (Terjadi pelanggaran kode terhadap invariant terkunci).
- `Exit 2`: FAIL-CLOSED ERROR (Kesalahan konfigurasi, regex tidak valid, atau gagal eksekusi).

---

## 4. Antarmuka CLI

- `invar init` : Menginisialisasi direktori `.invar/` di root proyek.
- `invar lock "<rule>" [options]` : Mengunci invariant baru (mendukung `--check`, `--pattern`, `--tier`, `--tag`).
- `invar check [--json]` : Mengaudit seluruh invariant dengan keluaran manusia atau JSON terstruktur.
- `invar verify <INV-ID>` : Menguji 1 invariant spesifik dalam milidetik.
- `invar query <keyword>` : Mencari invariant berdasarkan teks atau tag.
- `invar hook [install|uninstall]` : Memasang atau mencabut pre-commit hook Git otomatis.
