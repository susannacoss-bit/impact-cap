import { CompanyRow } from './types';

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function textScore(text: string | null | undefined, maxPoints: number) {
  if (!text || !text.trim()) return 0;
  return maxPoints;
}

function normalizedInverse(value: number | null | undefined, best: number, worst: number, maxPoints: number) {
  if (value === null || value === undefined || Number.isNaN(value)) return maxPoints * 0.4;
  if (value <= best) return maxPoints;
  if (value >= worst) return 0;
  const span = worst - best;
  return maxPoints * (1 - (value - best) / span);
}

function normalizedPositive(value: number | null | undefined, floor: number, ceiling: number, maxPoints: number) {
  if (value === null || value === undefined || Number.isNaN(value)) return maxPoints * 0.35;
  if (value <= floor) return 0;
  if (value >= ceiling) return maxPoints;
  return maxPoints * ((value - floor) / (ceiling - floor));
}

export function scoreCompany(input: Partial<CompanyRow>) {
  const impact = clamp(
    textScore(input.impact_social, 10) + textScore(input.impact_environmental, 10),
    0,
    20
  );

  const multiples = clamp(normalizedInverse(input.ev_to_sales, 1.5, 8, 15), 0, 15);
  const growth = clamp(normalizedPositive(input.revenue_growth_yoy, 0, 40, 15), 0, 15);
  const management = clamp(textScore(input.management_notes, 10), 0, 10);
  const insider = clamp(normalizedPositive(input.insider_buy_value_6m, 0, 500000, 10), 0, 10);

  const analystBase = (() => {
    const summary = (input.analyst_rating_summary || '').toLowerCase();
    if (summary.includes('strong buy')) return 8;
    if (summary.includes('buy')) return 7;
    if (summary.includes('hold')) return 4;
    if (summary.includes('sell')) return 1;
    return 3;
  })();
  const analystUpside = normalizedPositive(input.analyst_upside_pct, 0, 50, 2);
  const analyst = clamp(analystBase + analystUpside, 0, 10);

  const catalyst = clamp(textScore(input.pending_catalyst, 10), 0, 10);

  const reasons = input.reason_to_buy || [];
  const reason = clamp(Math.min(reasons.length, 3) / 3 * 10, 0, 10);

  const total = clamp(impact + multiples + growth + management + insider + analyst + catalyst + reason, 0, 100);

  return {
    score_total: Math.round(total),
    score_impact: Math.round(impact),
    score_multiples: Math.round(multiples),
    score_growth: Math.round(growth),
    score_management: Math.round(management),
    score_insider: Math.round(insider),
    score_analyst: Math.round(analyst),
    score_catalyst: Math.round(catalyst),
    score_reason: Math.round(reason),
  };
}
