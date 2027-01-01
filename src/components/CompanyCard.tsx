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

interface CompanyCardProps {
  result: SearchResult;
}

export function CompanyCard({ result }: CompanyCardProps) {
  const { company, matchedBy } = result;
  const statusClass =
    STATUS_STYLES[company.status] ?? 'bg-slate-100 text-slate-700 ring-slate-200';

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <h2
            className="min-w-0 flex-1 truncate text-base font-semibold leading-snug text-slate-900"
            title={company.name}
          >
            {company.name}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}`}
          >
            {company.status}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 overflow-hidden">
          <span
            className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 font-mono text-xs ${
              matchedBy === 'company_number'
                ? 'bg-purple-50 text-purple-800 ring-1 ring-purple-200'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {company.companyNumber}
          </span>

          {matchedBy === 'old_name' && (
            <span className="inline-flex shrink-0 items-center rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
              Matched old name
            </span>
          )}
        </div>

        <p
          className="mt-2 h-4 truncate text-xs leading-4 text-slate-600"
          title={company.oldName ?? undefined}
        >
          {company.oldName ? (
            <>
              <span className="font-medium text-slate-500">Formerly:</span>{' '}
              {company.oldName}
            </>
          ) : (
            '\u00A0'
          )}
        </p>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
        <div className="min-w-0">
          <dt className="text-slate-400">State</dt>
          <dd className="mt-0.5 truncate font-medium text-slate-800" title={company.state}>
            {company.state}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-slate-400">Incorporated</dt>
          <dd className="mt-0.5 truncate font-medium text-slate-800">
            {formatIncorporatedDate(company.incorporated)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-slate-400">Paid-up Capital</dt>
          <dd
            className="mt-0.5 truncate font-medium text-slate-800"
            title={formatExactInr(company.paidUpCapitalInr)}
          >
            {formatPaidUpCapital(company.paidUpCapitalInr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
