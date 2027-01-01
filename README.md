# FileSure Company Search (`filesure-company-search-`)

![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Architecture](https://img.shields.io/badge/Architecture-100%25_Client--Side-7E22CE?style=flat-square)
![Auth](https://img.shields.io/badge/Login-Zero_Sign--In-10B981?style=flat-square)

**A zero-login, client-side Indian company search built for CAs, lawyers, and business owners—finding companies by registered name, former name (`old_name`), or CIN (`company_number`) even with spelling mistakes, near-twins, and exact duplicate names.**

---

## 60-Second Interview Walkthrough Map

Use these exact live queries in order to demonstrate every core requirement and edge case:

1. **Default Browse (Empty Input):** Notice `600 companies indexed`, original CSV order, `Showing 24 of 600`, and `Show more (576 remaining)` pagination.
2. **Typo Tolerance:** Type `Kaverya` $\rightarrow$ returns `Kaveriya ...` companies via bounded Levenshtein matching.
3. **Former Name (`old_name`) Lookup:** Click `Everline Foods` $\rightarrow$ surfaces `Quillon Agro India Private Limited` with the `Matched old name` badge and purple `Formerly: Everline Foods Pvt Ltd` line.
4. **Duplicate & Near-Twin Disambiguation:** Search `Devgiri Chemicals` (6 matches: 5 exact duplicates + 1 near-twin) or `Yashodeep Agro` (7 variants differing by `India` / `Private Limited` / `Limited`) $\rightarrow$ compare unique CINs, status left-edges/pills, states, incorporation dates, and paid-up capital.
5. **CIN Lookup:** Search `U63241UP2023PTC100000` (or lowercase/partial `PTC100`) $\rightarrow$ exact `company_number` match (`score = 1000`).
6. **Composable Filters:** Select `Maharashtra` + `Active` $\rightarrow$ click `Reset` to restore all 600 rows.
7. **Zero-Match Recovery & Long Input:** Type `zzzznotacompany` to show `"No matching companies found"` + `"What to try next"`, then paste a `150+` character string to verify the 120-char scoring clamp and zero horizontal overflow on desktop and mobile (`375px`).

---

## System Architecture & Data Flow

All indexing, normalization, fuzzy scoring, and filtering run in-memory in the browser over the unmodified, read-only `companies.csv` (~61 KB).

```text
[companies.csv (Read-Only, 600 rows)]
        │  Vite ?raw static import (zero extra HTTP fetch)
        ▼
[src/lib/parseCsv.ts]
  └─ RFC-4180 parser (handles BOM, LF/CRLF, quoted fields) -> Company[]
        │
        ▼
[src/lib/searchCompanies.ts]
  ├─ buildSearchIndex(): precomputes lowercase/normalized tokens
  │    (strips Private Limited, Pvt Ltd, Limited, LLP, (India), India)
  └─ searchCompanies(index, query, state, status):
       ├─ Empty query -> original CSV rowIndex order + active filters
       └─ Non-empty (clamped at 120 chars for fuzzy safety):
            1. Exact / partial company_number (CIN)
            2. Exact name / old_name
            3. Normalized core-name (near-twins)
            4. Token / prefix match
            5. Bounded Levenshtein typo distance (1–2 edits)
        │
        ▼
[src/App.tsx] (Local React state + 24-card pagination)
  ├─ Matches > 0 -> [src/components/CompanyCard.tsx]
  │    (uniform height, fixed h-4 Formerly slot, status left edge, micro-boxes)
  └─ Matches == 0 -> [src/components/EmptyState.tsx]
       ("What to try next" guidance + one-click filter/search reset + Try chips)
```

---

## Feature & Edge-Case Matrix

| Capability / Edge Case | Verified Behavior | Source File |
| :--- | :--- | :--- |
| **Spelling mistakes** | 1–2 character drops, substitutions, transpositions (`Kaverya`, `Chndika`, `Vasundara`, `Devgrii`, `Yashodep Agro`, `devgirichemicals`) | [src/lib/searchCompanies.ts](src/lib/searchCompanies.ts) |
| **Former names (`old_name`)** | Searches all 90 populated `old_name` rows (including typos like `Everlne Foods`) and tags results with `Matched old name` | [src/lib/searchCompanies.ts](src/lib/searchCompanies.ts), [src/components/CompanyCard.tsx](src/components/CompanyCard.tsx) |
| **Company number (CIN)** | Case-insensitive exact (`score = 1000`) and partial prefix/substring (`>= 3` chars) matching | [src/lib/searchCompanies.ts](src/lib/searchCompanies.ts) |
| **Near-twins & duplicates** | Strips legal suffixes & `(India)`/`India` so all variants group together; cards surface CIN, `state`, `status`, `incorporated`, `paid_up_capital_inr`, and `old_name` | [src/components/CompanyCard.tsx](src/components/CompanyCard.tsx), [src/lib/formatters.ts](src/lib/formatters.ts) |
| **State & Status filters** | Dynamically derived `10` states dropdown + `4` status pills (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`), composable with search | [src/App.tsx](src/App.tsx) |
| **Empty input** | Search-first hero with `Try:` chips + all 600 companies browsable in original CSV order, paginated 24 cards at a time | [src/App.tsx](src/App.tsx) |
| **Nothing matches** | Clear `"No matching companies found"` panel, truncated query echo (`60` chars), `"What to try next"` tips, filter/search reset, and sample chips | [src/components/EmptyState.tsx](src/components/EmptyState.tsx) |
| **Very long input (`500+` chars)** | Fuzzy scoring clamped to first `120` chars with a non-blocking notice; zero UI freeze or horizontal overflow | [src/lib/searchCompanies.ts](src/lib/searchCompanies.ts), [src/App.tsx](src/App.tsx) |
| **Phone (`375px`) & Laptop parity** | Responsive 1-col / 2-col grid, `overflow-x: hidden`, compact uppercase status pills, `truncate` + `min-w-0` micro-boxes | [src/index.css](src/index.css), [src/components/CompanyCard.tsx](src/components/CompanyCard.tsx) |

---

## Architectural Trade-Offs (Chosen vs. Decided Against)

| Decision | Chosen | Decided Against | Why |
| :--- | :--- | :--- | :--- |
| **Runtime & Hosting** | Static Vite + React + TypeScript on Vercel | Backend API / Database / Auth | `companies.csv` is 600 rows (~61 KB); zero-login client-side execution eliminates latency, hosting cost, and auth friction. |
| **CSV Loading** | Vite `?raw` static import | Runtime `fetch('/companies.csv')` or `@rollup/plugin-dsv` | Instant first render with zero loading flash, zero extra HTTP request, and keeps `companies.csv` untouched in the repo root. |
| **CSV Parsing** | Small RFC-4180 TypeScript helper (`parseCsv.ts`) | `papaparse` | Zero external dependencies, ~1 KB, 100% transparent and easy to trace in a live interview. |
| **Search Engine** | Custom zero-dependency TS scorer (`searchCompanies.ts`) | `Fuse.js` | Gives explicit control over Indian suffix/`(India)` normalization, CIN priority, and `old_name` match tagging. |
| **State & Chrome** | Local React `useState` / `useMemo` + honest UI | Redux / Zustand / fake `filesure.in` nav dropdowns | Avoids over-engineering and ensures zero dead buttons or fake paywalls. |

---

## Verified Dataset Summary (`companies.csv`)

Audited in read-only mode (61,117 bytes, UTF-8 without BOM, LF line endings, 0 double-quotes, 0 malformed rows):

| Metric | Verified Value |
| :--- | :--- |
| **Total data rows** | `600` (601 lines including header) |
| **Columns (`7`)** | `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr` |
| **Unique `company_number` (CIN)** | `600` (0 duplicates, 0 nulls) |
| **`old_name` coverage** | `90` populated (`86` unique), `510` empty/null (`30` match an active `name` verbatim; `77` match a normalized core name) |
| **Exact duplicate `name` groups** | `132` groups spanning `308` rows (`176` extra rows; up to 5x occurrences) |
| **Near-twin core-name groups** | `132` groups spanning `410` rows across `260` unique normalized core names |
| **States (`10`)** | `Delhi`, `Gujarat`, `Karnataka`, `Kerala`, `Maharashtra`, `Rajasthan`, `Tamil Nadu`, `Telangana`, `Uttar Pradesh`, `West Bengal` |
| **Statuses (`4`)** | `Active` (`339`), `Amalgamated` (`91`), `Strike Off` (`85`), `Under Liquidation` (`85`) |
| **Value ranges** | `incorporated`: `1985-01-05` to `2024-12-17`; `paid_up_capital_inr`: `200,000` (₹2.00 L) to `49,900,000` (₹4.99 Cr) |

---

## FileSure Brand & UI Alignment

* **Visual Atmosphere:** Matches `filesure.in` with a repeating `+` grid background, soft lavender (left) and warm peach/orange (right) radial washes, plus a desktop cursor-tracked spotlight (`--mx` / `--my` CSS variables, zero React re-renders).
* **Card Hierarchy:** Uniform height across all 600 records—compact uppercase status pills, status-colored left border edge, purple `Formerly:` highlight inside a fixed `h-4` slot, and crisp bordered micro-boxes for `State`, `Incorporated`, and `Paid-up Capital`.
* **Zero Dead UI:** Every visible button, chip, filter, and reset control is wired to live state computed directly from `companies.csv`.

---

## AI Steering, Verification & Repo Hygiene

* **Unedited AI Transcript:** Full, unedited AI chat history is preserved in [ai-chats/antigravity-chat.md](ai-chats/antigravity-chat.md) (committed in `bb937a1`).
* **Read-Only Data Integrity:** `companies.csv` was audited in read-only mode prior to coding and verified unchanged (`61,117` bytes) after every edit and build.
* **Real Issues Caught & Fixed During Steering:**
  1. **Shifting Card Heights & Dividers:** Initially, `CompanyCard` only rendered `Formerly:` when `old_name` existed and allowed long titles to wrap—causing neighboring cards to misalign. Fixed by locking a single-line `truncate` title and a fixed `h-4` `Formerly:` slot so every card stays identical in height.
  2. **Washed-Out Initial Contrast:** Early cards (`slate-400` labels, flat grey CIN pills) lacked `filesure.in`’s visual hierarchy. Audited against `filesure.in` screenshots in read-only mode first, then added status left-edges, compact uppercase pills, purple `Formerly:` contrast, bordered micro-boxes, and the cursor-tracked hero spotlight.
* **Verification:** `npm run build` (`tsc -b && vite build`) passes with 0 errors, and read-only Node integration tests verified all 600 parsed rows, typo/CIN/`old_name`/near-twin queries, filters, zero-match, and 500-char edge cases.

---

## Local Setup

```bash
npm install
npm run dev      # Start local Vite dev server (http://localhost:5173)
npm run build    # Type-check (tsc -b) and build static dist/ for Vercel
```

---

## Repository Structure

```text
filesure/
├── ai-chats/
│   └── antigravity-chat.md       # Unedited AI conversation export (commit bb937a1)
├── src/
│   ├── components/
│   │   ├── CompanyCard.tsx       # Fixed-height disambiguated company card
│   │   └── EmptyState.tsx        # Zero-match state + "What to try next" recovery
│   ├── lib/
│   │   ├── formatters.ts         # Indian currency (Cr/L) & date formatters
│   │   ├── parseCsv.ts           # Small RFC-4180 CSV parser
│   │   └── searchCompanies.ts    # Normalization, CIN/old_name/typo scorer & filters
│   ├── types/
│   │   └── company.ts            # TypeScript interfaces for CSV records & results
│   ├── App.tsx                   # Search hero, filters, 24-card pagination
│   ├── index.css                 # Tailwind CSS + FileSure hero grid & spotlight
│   └── main.tsx                  # React entry point
├── .gitignore                    # Excludes node_modules/, dist/
├── companies.csv                 # Read-only source dataset (600 companies)
├── index.html                    # App shell + Inter & JetBrains Mono fonts
├── package.json
├── tsconfig.json
└── vite.config.ts
```
