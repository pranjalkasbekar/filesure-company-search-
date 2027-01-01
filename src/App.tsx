import { useMemo, useRef, useState } from 'react';
import companiesCsvRaw from '../companies.csv?raw';
import { parseCompaniesCsv } from './lib/parseCsv';
import { buildSearchIndex, searchCompanies } from './lib/searchCompanies';
import type { CompanyStatus } from './types/company';
import { CompanyCard } from './components/CompanyCard';
import { EmptyState } from './components/EmptyState';

const PAGE_SIZE = 24;

const STATUS_OPTIONS: readonly ('All' | CompanyStatus)[] = [
  'All',
  'Active',
  'Amalgamated',
  'Strike Off',
  'Under Liquidation',
];

const SAMPLE_QUERIES = [
  'Devgiri Chemicals',
  'Everline Foods',
  'Yashodeep Agro',
  'Kaverya',
  'U63241UP2023PTC100000',
] as const;

export default function App() {
  const companies = useMemo(() => parseCompaniesCsv(companiesCsvRaw), []);
  const searchIndex = useMemo(() => buildSearchIndex(companies), [companies]);
  const states = useMemo(
    () => Array.from(new Set(companies.map((c) => c.state))).sort(),
    [companies]
  );

  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const inputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  function handleHeroMouseMove(e: React.MouseEvent<HTMLElement>) {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  const results = useMemo(
    () => searchCompanies(searchIndex, query, stateFilter, statusFilter),
    [searchIndex, query, stateFilter, statusFilter]
  );

  const visibleResults = results.slice(0, visibleCount);
  const remaining = Math.max(0, results.length - visibleResults.length);
  const hasActiveFilters = stateFilter !== 'All' || statusFilter !== 'All';
  const hasQuery = query.trim().length > 0;
  const isLongQuery = query.trim().length > 120;

  function handleQueryChange(next: string) {
    setQuery(next);
    setVisibleCount(PAGE_SIZE);
  }

  function handleStateChange(next: string) {
    setStateFilter(next);
    setVisibleCount(PAGE_SIZE);
  }

  function handleStatusChange(next: string) {
    setStatusFilter(next);
    setVisibleCount(PAGE_SIZE);
  }

  function handleResetFilters() {
    setStateFilter('All');
    setStatusFilter('All');
    setVisibleCount(PAGE_SIZE);
  }

  function handleClearAll() {
    setQuery('');
    setStateFilter('All');
    setStatusFilter('All');
    setVisibleCount(PAGE_SIZE);
    inputRef.current?.focus();
  }

  function handleSelectSample(sample: string) {
    setQuery(sample);
    setStateFilter('All');
    setStatusFilter('All');
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={handleClearAll}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            {/* Geometric FileSure-style grid mark */}
            <svg
              className="h-6 w-6 text-purple-700"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="5" height="5" rx="1" />
              <rect x="9.5" y="2" width="5" height="5" rx="1" />
              <rect x="17" y="2" width="5" height="5" rx="1" opacity="0.45" />
              <rect x="2" y="9.5" width="5" height="5" rx="1" />
              <rect x="9.5" y="9.5" width="5" height="5" rx="1" opacity="0.45" />
              <rect x="17" y="9.5" width="5" height="5" rx="1" />
              <rect x="2" y="17" width="5" height="5" rx="1" opacity="0.45" />
              <rect x="9.5" y="17" width="5" height="5" rx="1" />
              <rect x="17" y="17" width="5" height="5" rx="1" />
            </svg>
            <span className="text-lg font-bold tracking-tight text-purple-700">
              FILESURE
            </span>
          </button>

          <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
            {companies.length} companies indexed
          </span>
        </div>
      </header>

      {/* Hero + Search */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="filesure-hero-bg border-b border-slate-200 px-4 py-8 sm:px-6 sm:py-12"
      >
        <div className="filesure-hero-spotlight" aria-hidden="true">
          <div className="filesure-hero-plus-mask" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            India’s company filings,{' '}
            <span className="text-purple-700">analysed.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Know any company before you deal with it. Search by registered name,
            former name, or company number — even with a spelling mistake.
          </p>

          {/* Elevated Search Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              inputRef.current?.blur();
            }}
            className="mx-auto mt-6 max-w-3xl rounded-2xl border border-slate-200/90 bg-white p-2 shadow-sm transition-all focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-100 sm:p-2.5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5">
                <svg
                  className="h-5 w-5 shrink-0 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Company name, old name, or CIN (e.g. Yashodeep Agro)"
                  aria-label="Search companies by name, old name, or company number"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange('')}
                    aria-label="Clear search"
                    className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full shrink-0 rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 transition-colors sm:w-auto cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {isLongQuery && (
            <p className="mt-2 text-xs text-amber-700">
              Long query detected — matching on the first 120 characters for fast results.
            </p>
          )}

          {/* Try Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Try:</span>
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 shadow-2xs hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 transition-colors cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filters & Results */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Filter Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="state-filter" className="sr-only">
              Filter by state
            </label>
            <select
              id="state-filter"
              value={stateFilter}
              onChange={(e) => handleStateChange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 focus:outline-none"
            >
              <option value="All">All states ({states.length})</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
              {STATUS_OPTIONS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(st)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-purple-700 bg-purple-700 text-white shadow-2xs'
                        : 'border-slate-200/80 bg-slate-50 text-slate-700 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700'
                    }`}
                  >
                    {st === 'All' ? 'All statuses' : st}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-slate-600 sm:justify-end">
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
              {results.length === 0
                ? '0 results'
                : `Showing ${visibleResults.length} of ${results.length}`}
            </span>
            {(hasActiveFilters || hasQuery) && (
              <button
                type="button"
                onClick={handleClearAll}
                className="font-semibold text-purple-700 hover:text-purple-800 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Results Grid or Empty State */}
        <div className="mt-6">
          {results.length === 0 ? (
            <EmptyState
              query={query}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
              onClearAll={handleClearAll}
              onSelectSample={handleSelectSample}
              samples={SAMPLE_QUERIES}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleResults.map((result) => (
                  <CompanyCard
                    key={result.company.companyNumber}
                    result={result}
                  />
                ))}
              </div>

              {remaining > 0 && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-xs hover:border-purple-300 hover:text-purple-700 transition-colors cursor-pointer"
                  >
                    Show more ({remaining} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
