export type CompanyStatus =
  | 'Active'
  | 'Amalgamated'
  | 'Strike Off'
  | 'Under Liquidation';

export interface Company {
  rowIndex: number;
  companyNumber: string;
  name: string;
  oldName: string | null;
  state: string;
  incorporated: string;
  status: CompanyStatus;
  paidUpCapitalInr: number;
}

export type MatchSource = 'company_number' | 'name' | 'old_name' | 'browse';

export interface SearchResult {
  company: Company;
  score: number;
  matchedBy: MatchSource;
}
