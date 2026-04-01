import { requireEnv } from './env';

type Json = Record<string, unknown> | Array<unknown>;

async function fmpFetch<T extends Json>(path: string): Promise<T> {
  const apiKey = requireEnv('FMP_API_KEY');
  const joiner = path.includes('?') ? '&' : '?';
  const url = `https://financialmodelingprep.com${path}${joiner}apikey=${apiKey}`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`FMP request failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function getCanadianMicrocapUniverse() {
  const data = await fmpFetch<any[]>(
    '/stable/company-screener?country=CA&isEtf=false&isFund=false&limit=3000'
  );

  return data.filter((row) => {
    const exchange = String(row.exchangeShortName || row.exchange || '');
    const revenue = Number(row.revenue || 0);
    const isCanadianListing = /TSX|TSXV|NEO|CSE/.test(exchange);
    return isCanadianListing && revenue > 0 && revenue < 100_000_000;
  });
}

export async function getCompanyProfile(symbol: string) {
  const [profile] = await fmpFetch<any[]>(`/stable/profile?symbol=${encodeURIComponent(symbol)}`);
  return profile || null;
}

export async function getIncomeStatement(symbol: string) {
  const [stmt] = await fmpFetch<any[]>(`/stable/income-statement?symbol=${encodeURIComponent(symbol)}&limit=2`);
  return stmt || null;
}

export async function getFinancialEstimates(symbol: string) {
  return fmpFetch<any[]>(`/stable/analyst-estimates?symbol=${encodeURIComponent(symbol)}&period=annual&page=0&limit=3`);
}

export async function getRatingsSnapshot(symbol: string) {
  const [rating] = await fmpFetch<any[]>(`/stable/ratings-snapshot?symbol=${encodeURIComponent(symbol)}`);
  return rating || null;
}

export async function getGradesSummary(symbol: string) {
  const [summary] = await fmpFetch<any[]>(`/stable/grades-summary?symbol=${encodeURIComponent(symbol)}`);
  return summary || null;
}

export async function getInsiderStats(symbol: string) {
  const [stats] = await fmpFetch<any[]>(`/stable/insider-trade-statistics?symbol=${encodeURIComponent(symbol)}`);
  return stats || null;
}

export async function getPressReleases(symbol: string) {
  return fmpFetch<any[]>(`/stable/press-releases?symbol=${encodeURIComponent(symbol)}&page=0&limit=5`);
}
