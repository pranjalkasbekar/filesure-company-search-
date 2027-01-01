<div align="center">

# FileSure Company Search

**Fast, zero-login client-side Indian company search built for CAs, lawyers, and business owners.**

[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Client-Side](https://img.shields.io/badge/Runtime-100%25_Client--Side-7E22CE?style=flat-square)](#architecture--data-flow)

</div>

---

People rarely type a company’s name the exact way it is registered. **FileSure Company Search** indexes a 600-company Indian registry dataset (`companies.csv`) entirely in the browser and finds the right entity across **registered names**, **former names (`old_name`)**, and **CINs (`company_number`)**—even with spelling mistakes, missing legal suffixes, or near-twin corporate names.

Designed to blend seamlessly into `filesure.in` with zero sign-in walls, zero backend dependencies, and instant static deployment on Vercel.

---

## Try It Live / Example Searches

| Query | What It Demonstrates | What You Get |
| :--- | :--- | :--- |
| `Kaverya` | **Typo tolerance** (1-character drop) | Matches `Kaveriya ...` companies via bounded Levenshtein distance |
| `Everline Foods` | **Former name (`old_name`) lookup** | Finds `Quillon Agro India Private Limited` with a `Matched old name` badge and purple `Formerly:` line |
| `Devgiri Chemicals` | **Exact duplicate disambiguation** | Returns all 6 matching rows separated by unique CIN, state, status, date, and paid-up capital |
| `Yashodeep Agro` | **Near-twin & suffix normalization** | Surfaces all 7 variants (`India Limited`, `India Private Limited`, `Limited`, `Private Limited`) together |
| `U63241UP2023PTC100000` | **CIN (`company_number`) lookup** | Exact match (`score = 1000`) for `Chandika Textiles Private Limited` (also works with partial or lowercase CINs) |
| `zzzznotacompany` | **Zero-match recovery** | Clear empty state with `"What to try next"` tips, one-click filter reset, and clickable sample queries |

---

## Core Capabilities

* **Multi-Field, Typo-Tolerant Search:** Searches `company_number`, `name`, and `old_name` simultaneously. Strips Indian legal suffixes (`Private Limited`, `Pvt Ltd`, `Limited`, `LLP`) and `(India)` / `India` tokens, then ranks exact CINs, exact names, normalized near-twins, prefix/token matches, and 1–2 edit Levenshtein typo matches.
* **Instant Disambiguation:** Every result card surfaces the registered `name`, unique `company_number` (CIN), uppercase `status` pill, status-colored left border, `state`, formatted `incorporated` date, `paid_up_capital_inr` (in `₹ Cr` / `₹ L`), and `Formerly: <old_name>` when present.
* **Composable State & Status Filtering:** Filter across all `10` states and `4` corporate statuses (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`), either alongside a search query or while browsing empty.
* **Smooth Browsing & Long-Input Safety:** Displays all `600` companies in original CSV order when the search box and filters are empty, paginated `24` cards at a time (`Show more`). Very long pastes are clamped to `120` characters for fuzzy scoring with a non-blocking notice and zero horizontal overflow.

---

## Architecture & Data Flow

Everything runs in-memory on the client—`companies.csv` (~61 KB) is bundled at build time, parsed once into typed records, and queried with zero network round-trips.

```text
[companies.csv (Read-Only, 600 rows)]
        │  Vite ?raw static import (zero extra HTTP fetch)
        ▼
[src/lib/parseCsv.ts]
  └─ RFC-4180 parser (BOM, LF/CRLF, quoted fields) -> Company[]
        │
        ▼
[src/lib/searchCompanies.ts]
  ├─ buildSearchIndex(): precomputes lowercase & normalized tokens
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

## Architectural Trade-Offs

| Decision | Chosen | Decided Against | Rationale |
| :--- | :--- | :--- | :--- |
| **Runtime & Hosting** | Static Vite + React + TypeScript on Vercel | Backend API / Database / Auth | `600` rows (~61 KB) fit comfortably in memory; static delivery removes server latency, DB overhead, and login friction. |
| **CSV Loading** | Vite `?raw` static import | Runtime `fetch('/companies.csv')` or `@rollup/plugin-dsv` | Zero loading flash, zero extra HTTP request, and keeps `companies.csv` untouched in the repository root. |
| **CSV Parsing** | Small RFC-4180 TypeScript helper (`parseCsv.ts`) | `papaparse` | Zero external runtime dependencies, tiny footprint, and full control over typed `Company` mapping. |
| **Search Engine** | Custom zero-dependency TS scorer (`searchCompanies.ts`) | `Fuse.js` | Gives explicit control over Indian suffix/`(India)` normalization, CIN priority, and `old_name` match tagging. |
| **State & Navigation** | Local React `useState` / `useMemo` | Redux / Zustand / placeholder nav menus | Keeps the UI lean with zero dead buttons, zero fake paywalls, and predictable state updates. |

---

## UI & UX Craftsmanship

* **FileSure Visual Language:** Built with a repeating `+` grid hero, soft lavender (left) and warm peach/orange (right) radial washes, and a desktop cursor-tracked spotlight driven by `--mx` / `--my` CSS custom properties (`onMouseMove`) for 60fps rendering with zero React re-renders.
* **Fixed-Height Card Alignment:** Cards with `Formerly:` names (`90` rows) and cards without (`510` rows) share the exact same outer height and divider alignment via single-line `truncate` titles and a reserved `h-4` `Formerly:` slot.
* **Clear Visual Hierarchy:** Compact uppercase status badges (`px-2 py-0.5 text-[10px] sm:text-[11px]`), status-colored left edges, purple `Formerly:` highlights, and bordered metadata micro-boxes (`State`, `Incorporated`, `Paid-up Capital`) keep dense records scannable on both `375px` mobile screens and desktop monitors.

---

## Dataset Profile (`companies.csv`)

Audited in read-only mode (`61,117` bytes, UTF-8 without BOM, LF line endings, `0` double-quotes, `0` malformed rows):

| Metric | Verified Value |
| :--- | :--- |
| **Total rows** | `600` data rows (`601` lines including header) |
| **Columns (`7`)** | `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr` |
| **Unique `company_number` (CIN)** | `600` (`0` duplicates, `0` nulls) |
| **`old_name` coverage** | `90` populated (`510` empty/null) |
| **Exact duplicate `name` groups** | `132` groups spanning `308` rows |
| **Near-twin core-name groups** | `132` groups spanning `410` rows |
| **States (`10`)** | `Delhi`, `Gujarat`, `Karnataka`, `Kerala`, `Maharashtra`, `Rajasthan`, `Tamil Nadu`, `Telangana`, `Uttar Pradesh`, `West Bengal` |
| **Statuses (`4`)** | `Active` (`339`), `Amalgamated` (`91`), `Strike Off` (`85`), `Under Liquidation` (`85`) |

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
│   └── antigravity-chat.md       # Archived build log
├── src/
│   ├── components/
│   │   ├── CompanyCard.tsx       # Fixed-height disambiguated company card
│   │   └── EmptyState.tsx        # Zero-match state + "What to try next" recovery
│   ├── lib/
│   │   ├── formatters.ts         # Indian currency (₹ Cr / ₹ L) & date formatters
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
