import type { Company, MatchSource, SearchResult } from '../types/company';

const MAX_FUZZY_QUERY_LENGTH = 120;

interface IndexedCompany {
  company: Company;
  cinUpper: string;
  nameLower: string;
  oldNameLower: string;
  normName: string;
  normOldName: string;
  nameTokens: string[];
  oldNameTokens: string[];
}

/** Strips legal suffixes and (India)/India to group near-twin company names. */
export function normalizeCompanyName(input: string): string {
  return input
    .toLowerCase()
    .replace(/\(india\)/g, ' ')
    .replace(/\bindia\b/g, ' ')
    .replace(/\bprivate\s+limited\b/g, ' ')
    .replace(/\bpvt\.?\s*ltd\.?\b/g, ' ')
    .replace(/\blimited\b/g, ' ')
    .replace(/\bllp\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenize(normalized: string): string[] {
  return normalized.length > 0 ? normalized.split(/\s+/) : [];
}

/** Bounded Levenshtein distance with early exit when exceeding maxDist. */
function levenshtein(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const chA = a[i - 1];
    for (let j = 1; j <= lenB; j++) {
      const cost = chA === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[lenB];
}

function maxTypoDistance(tokenLen: number): number {
  if (tokenLen <= 2) return 0;
  if (tokenLen <= 5) return 1;
  return 2;
}

/** Scores a query against one target (either current name or old_name). */
function scoreTextField(
  queryRawLower: string,
  queryNorm: string,
  queryTokens: string[],
  targetLower: string,
  targetNorm: string,
  targetTokens: string[],
  isOldName: boolean
): number {
  if (!targetLower) return 0;
  const oldPenalty = isOldName ? 25 : 0;

  // 1. Exact full string match
  if (queryRawLower === targetLower) return 960 - oldPenalty;

  // 2. Exact normalized core-name match (catches near-twins & suffix variations)
  if (queryNorm.length > 0 && queryNorm === targetNorm) {
    return 880 - oldPenalty;
  }

  // 3. Prefix match on full or normalized name
  if (queryNorm.length >= 2 && targetNorm.startsWith(queryNorm)) {
    return 820 - oldPenalty;
  }

  // 4. Token-by-token matching (exact token, prefix token, or fuzzy typo)
  if (queryTokens.length === 0 || targetTokens.length === 0) return 0;

  let totalTokenScore = 0;
  let matchedCount = 0;

  for (const qt of queryTokens) {
    let bestForToken = 0;
    const allowedDist = maxTypoDistance(qt.length);

    for (const tt of targetTokens) {
      if (tt === qt) {
        bestForToken = Math.max(bestForToken, 100);
      } else if (qt.length >= 2 && tt.startsWith(qt)) {
        bestForToken = Math.max(bestForToken, 85);
      } else if (qt.length >= 3 && tt.includes(qt)) {
        bestForToken = Math.max(bestForToken, 72);
      } else if (allowedDist > 0) {
        const dist = levenshtein(qt, tt, allowedDist);
        if (dist <= allowedDist) {
          bestForToken = Math.max(bestForToken, dist === 1 ? 65 : 50);
        }
      }
    }

    if (bestForToken > 0) {
      matchedCount++;
      totalTokenScore += bestForToken;
    }
  }

  // Require all query tokens to match when query has <= 2 tokens; allow >= 60% for longer queries
  const requiredMatches =
    queryTokens.length <= 2
      ? queryTokens.length
      : Math.ceil(queryTokens.length * 0.6);

  if (matchedCount >= requiredMatches) {
    const avg = totalTokenScore / queryTokens.length;
    const coverageBonus = matchedCount === queryTokens.length ? 40 : 0;
    return Math.round(500 + avg * 2 + coverageBonus - oldPenalty);
  }

  // 5. Fallback: whole-string fuzzy match for merged/short misspelt queries
  if (queryNorm.length >= 4 && targetNorm.length >= 4) {
    const wholeAllowed = queryNorm.length >= 8 ? 2 : 1;
    const dist = levenshtein(queryNorm, targetNorm, wholeAllowed);
    if (dist <= wholeAllowed) {
      return 520 - dist * 40 - oldPenalty;
    }
  }

  return 0;
}

export function buildSearchIndex(companies: Company[]): IndexedCompany[] {
  return companies.map((company) => {
    const nameLower = company.name.toLowerCase();
    const oldNameLower = company.oldName ? company.oldName.toLowerCase() : '';
    const normName = normalizeCompanyName(company.name);
    const normOldName = company.oldName
      ? normalizeCompanyName(company.oldName)
      : '';

    return {
      company,
      cinUpper: company.companyNumber.toUpperCase(),
      nameLower,
      oldNameLower,
      normName,
      normOldName,
      nameTokens: tokenize(normName),
      oldNameTokens: tokenize(normOldName),
    };
  });
}

export function searchCompanies(
  index: IndexedCompany[],
  rawQuery: string,
  stateFilter: string,
  statusFilter: string
): SearchResult[] {
  const trimmed = rawQuery.trim();
  const hasState = stateFilter !== 'All';
  const hasStatus = statusFilter !== 'All';

  // Empty query: preserve original CSV order, filtered by state/status if active
  if (trimmed.length === 0) {
    const results: SearchResult[] = [];
    for (const item of index) {
      if (hasState && item.company.state !== stateFilter) continue;
      if (hasStatus && item.company.status !== statusFilter) continue;
      results.push({ company: item.company, score: 0, matchedBy: 'browse' });
    }
    return results;
  }

  // Guard very long inputs so UI and Levenshtein stay fast
  const bounded = trimmed.slice(0, MAX_FUZZY_QUERY_LENGTH);
  const queryUpper = bounded.toUpperCase();
  const queryLower = bounded.toLowerCase();
  const queryNorm = normalizeCompanyName(bounded);
  const queryTokens = tokenize(queryNorm);

  // If user typed only punctuation/suffixes (e.g. "Pvt Ltd") with no core tokens,
  // still allow raw substring match on name/oldName/CIN.
  const results: SearchResult[] = [];

  for (const item of index) {
    if (hasState && item.company.state !== stateFilter) continue;
    if (hasStatus && item.company.status !== statusFilter) continue;

    let bestScore = 0;
    let matchedBy: MatchSource = 'name';

    // Check company_number (CIN)
    if (item.cinUpper === queryUpper) {
      bestScore = 1000;
      matchedBy = 'company_number';
    } else if (queryUpper.length >= 3 && item.cinUpper.includes(queryUpper)) {
      const cinScore = item.cinUpper.startsWith(queryUpper) ? 900 : 840;
      if (cinScore > bestScore) {
        bestScore = cinScore;
        matchedBy = 'company_number';
      }
    }

    // Check current registered name
    const nameScore = scoreTextField(
      queryLower,
      queryNorm,
      queryTokens,
      item.nameLower,
      item.normName,
      item.nameTokens,
      false
    );
    if (nameScore > bestScore) {
      bestScore = nameScore;
      matchedBy = 'name';
    }

    // Check old_name (90 populated rows)
    if (item.oldNameLower) {
      const oldScore = scoreTextField(
        queryLower,
        queryNorm,
        queryTokens,
        item.oldNameLower,
        item.normOldName,
        item.oldNameTokens,
        true
      );
      if (oldScore > bestScore) {
        bestScore = oldScore;
        matchedBy = 'old_name';
      }
    }

    // Substring fallback if query had only legal suffixes like "Private Limited"
    if (bestScore === 0 && queryTokens.length === 0 && queryLower.length >= 3) {
      if (item.nameLower.includes(queryLower)) {
        bestScore = 400;
        matchedBy = 'name';
      } else if (item.oldNameLower.includes(queryLower)) {
        bestScore = 375;
        matchedBy = 'old_name';
      }
    }

    if (bestScore > 0) {
      results.push({ company: item.company, score: bestScore, matchedBy });
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.company.rowIndex - b.company.rowIndex;
  });

  return results;
}
