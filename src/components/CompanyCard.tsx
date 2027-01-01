import type { CompanyStatus, SearchResult } from '../types/company';
import {
  formatExactInr,
  formatIncorporatedDate,
  formatPaidUpCapital,
} from '../lib/formatters';

const STATUS_STYLES: Record<CompanyStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Amalgamated: 'bg-purple-50 text-purple-700 ring-purple-200',
  'Strike Off': 'bg-amber-50 text-amber-800 ring-amber-200',
  'Under Liquidation': 'bg-rose-50 text-rose-700 ring-rose-200',
};

const STATUS_EDGE_STYLES: Record<CompanyStatus, string> = {
  Active: 'border-l-emerald-500',
  Amalgamated: 'border-l-purple-600',
  'Strike Off': 'border-l-amber-500',
  'Under Liquidation': 'border-l-rose-500',
};

interface CompanyCardProps {
  result: SearchResult;
}

export function CompanyCard({ result }: CompanyCardProps) {
  const { company, matchedBy } = result;
  const statusClass =
    STATUS_STYLES[company.status] ?? 'bg-slate-100 text-slate-700 ring-slate-200';
  const edgeClass = STATUS_EDGE_STYLES[company.status] ?? 'border-l-slate-300';

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-xl border border-slate-200/90 border-l-[3px] ${edgeClass} bg-white p-4 sm:p-5 shadow-xs transition-all duration-150 hover:border-purple-300 hover:shadow-md hover:shadow-purple-900/5`}
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
          <h2
            className="min-w-0 flex-1 truncate text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-purple-950"
            title={company.name}
          >
            {company.name}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] sm:px-2.5 sm:text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${statusClass}`}
          >
            {company.status}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 overflow-hidden">
          <span
            className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-xs transition-colors ${
              matchedBy === 'company_number'
                ? 'border-purple-200 bg-purple-50 text-purple-800'
                : 'border-slate-200/80 bg-slate-50 text-slate-700 group-hover:border-purple-200 group-hover:bg-purple-50/70 group-hover:text-purple-800'
            }`}
          >
            {company.companyNumber}
          </span>

          {matchedBy === 'old_name' && (
            <span className="inline-flex shrink-0 items-center rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
              Matched old name
            </span>
          )}
        </div>

        <p
          className="mt-2 h-4 truncate text-xs leading-4 text-purple-700"
          title={company.oldName ?? undefined}
        >
          {company.oldName ? (
            <>
              <span className="font-semibold text-purple-600">Formerly:</span>{' '}
              <span className="font-medium text-purple-800">{company.oldName}</span>
            </>
          ) : (
            '\u00A0'
          )}
        </p>
      </div>

      <dl className="mt-2.5 grid grid-cols-3 gap-1.5 sm:gap-2 border-t border-slate-100 pt-2.5 text-xs">
        <div className="min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-1.5">
          <dt className="truncate font-medium text-slate-500">State</dt>
          <dd className="mt-0.5 truncate font-semibold text-slate-900" title={company.state}>
            {company.state}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-1.5">
          <dt className="truncate font-medium text-slate-500">Incorporated</dt>
          <dd className="mt-0.5 truncate font-semibold text-slate-900">
            {formatIncorporatedDate(company.incorporated)}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-1.5">
          <dt className="truncate font-medium text-slate-500">Paid-up Capital</dt>
          <dd
            className="mt-0.5 truncate font-semibold text-slate-900"
            title={formatExactInr(company.paidUpCapitalInr)}
          >
            {formatPaidUpCapital(company.paidUpCapitalInr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
