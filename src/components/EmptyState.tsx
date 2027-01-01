interface EmptyStateProps {
  query: string;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onClearAll: () => void;
  onSelectSample: (sample: string) => void;
  samples: readonly string[];
}

export function EmptyState({
  query,
  hasActiveFilters,
  onResetFilters,
  onClearAll,
  onSelectSample,
  samples,
}: EmptyStateProps) {
  const displayQuery =
    query.trim().length > 60 ? `${query.trim().slice(0, 60)}…` : query.trim();

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-xs">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-purple-50 text-purple-700">
        <svg
          className="h-5 w-5"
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
      </div>

      <h3 className="mt-3 text-base font-semibold text-slate-900">
        No matching companies found
      </h3>

      <p className="mt-1.5 text-sm text-slate-600 break-words">
        {displayQuery ? (
          <>
            Nothing matched{' '}
            <span className="font-medium text-slate-800">“{displayQuery}”</span>
            {hasActiveFilters ? ' with the current state/status filters.' : '.'}
          </>
        ) : (
          'No companies match the selected state and status filters.'
        )}
      </p>

      <div className="mt-5 rounded-xl bg-slate-50 p-4 text-left text-xs sm:text-sm text-slate-600">
        <p className="font-semibold text-slate-800">What to try next</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Check for extra words or drop suffixes like “Private Limited” or “India”.</li>
          <li>Try searching by a former name or by the 21-character CIN (company number).</li>
          {hasActiveFilters && (
            <li>Clear the active State or Status filter—matches may exist in another state or status.</li>
          )}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg bg-purple-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-purple-800 transition-colors cursor-pointer"
          >
            Clear state &amp; status filters
          </button>
        )}
        <button
          type="button"
          onClick={onClearAll}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Reset search
        </button>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">Or try one of these:</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {samples.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onSelectSample(sample)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
