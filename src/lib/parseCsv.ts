import type { Company, CompanyStatus } from '../types/company';

/** Parses a single RFC-4180 CSV line, supporting quoted fields and escaped quotes. */
function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

/** Parses raw companies.csv text into typed Company records without modifying source data. */
export function parseCompaniesCsv(rawCsv: string): Company[] {
  const cleaned = rawCsv.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const idx = (col: string) => headers.indexOf(col);

  const iCin = idx('company_number');
  const iName = idx('name');
  const iOld = idx('old_name');
  const iState = idx('state');
  const iInc = idx('incorporated');
  const iStatus = idx('status');
  const iCap = idx('paid_up_capital_inr');

  const companies: Company[] = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r]);
    if (cols.length < 7) continue;
    const oldVal = cols[iOld]?.trim() ?? '';
    companies.push({
      rowIndex: r - 1,
      companyNumber: cols[iCin].trim(),
      name: cols[iName].trim(),
      oldName: oldVal.length > 0 ? oldVal : null,
      state: cols[iState].trim(),
      incorporated: cols[iInc].trim(),
      status: cols[iStatus].trim() as CompanyStatus,
      paidUpCapitalInr: Number(cols[iCap].trim()) || 0,
    });
  }
  return companies;
}
