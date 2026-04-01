import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';
import {
  getCanadianMicrocapUniverse,
  getCompanyProfile,
  getFinancialEstimates,
  getGradesSummary,
  getInsiderStats,
  getPressReleases,
  getRatingsSnapshot,
} from '@/lib/fmp';
import { scoreCompany } from '@/lib/scoring';

function toNumber(value: unknown): number | null {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function inferReasonToBuy(params: {
  evToSales: number | null;
  growth: number | null;
  upside: number | null;
}) {
  const reasons: string[] = [];
  if ((params.evToSales ?? 99) < 2 && (params.upside ?? 0) > 15) reasons.push('undervalued');
  if ((params.evToSales ?? 99) < 3) reasons.push('value play');
  if ((params.growth ?? 0) > 20 || (params.upside ?? 0) > 30) reasons.push('momentum');
  return Array.from(new Set(reasons));
}

export async function POST() {
  const supabase = getSupabaseServerClient();

  try {
    const universe = await getCanadianMicrocapUniverse();
    const target = universe.slice(0, 40);

    for (const raw of target) {
      const symbol = String(raw.symbol || '').toUpperCase();
      if (!symbol) continue;

      const [profile, estimates, rating, grades, insiderStats, pressReleases, existingResult] = await Promise.all([
        getCompanyProfile(symbol),
        getFinancialEstimates(symbol),
        getRatingsSnapshot(symbol),
        getGradesSummary(symbol),
        getInsiderStats(symbol),
        getPressReleases(symbol),
        supabase.from('companies').select('*').eq('symbol', symbol).maybeSingle(),
      ]);

      const currentRevenue = toNumber(raw.revenue);
      const estimatedRevenue = toNumber(estimates?.[0]?.estimatedRevenueAvg);
      const revenueGrowth = currentRevenue && estimatedRevenue
        ? ((estimatedRevenue - currentRevenue) / currentRevenue) * 100
        : null;

      const analystSummary = grades
        ? [
            grades.strongBuy ? `Strong Buy ${grades.strongBuy}` : null,
            grades.buy ? `Buy ${grades.buy}` : null,
            grades.hold ? `Hold ${grades.hold}` : null,
          ].filter(Boolean).join(' • ')
        : null;

      const analystUpside = (() => {
        const currentPrice = toNumber(profile?.price);
        const targetPrice = toNumber(estimates?.[0]?.estimatedPriceAvg);
        if (!currentPrice || !targetPrice) return null;
        return ((targetPrice - currentPrice) / currentPrice) * 100;
      })();

      const evToSales = toNumber(rating?.ratingDetailsDCFScore)
        ? toNumber(raw.enterpriseValue) && currentRevenue
          ? Number(raw.enterpriseValue) / currentRevenue
          : null
        : null;

      const pendingCatalyst = pressReleases?.[0]?.title || existingResult.data?.pending_catalyst || null;
      const reasonToBuy = existingResult.data?.reason_to_buy?.length
        ? existingResult.data.reason_to_buy
        : inferReasonToBuy({ evToSales, growth: revenueGrowth, upside: analystUpside });

      const merged = {
        symbol,
        name: profile?.companyName || raw.companyName || symbol,
        exchange: profile?.exchangeShortName || raw.exchangeShortName || raw.exchange || 'TSXV',
        sector: profile?.sector || raw.sector || null,
        industry: profile?.industry || null,
        country: profile?.country || raw.country || 'CA',
        market_cap: toNumber(profile?.mktCap ?? raw.marketCap),
        revenue_ttm: currentRevenue,
        price: toNumber(profile?.price),
        currency: profile?.currency || 'CAD',
        description: profile?.description || null,
        website: profile?.website || null,
        image: profile?.image || null,
        ceo: profile?.ceo || null,
        full_time_employees: toNumber(profile?.fullTimeEmployees),
        impact_social: existingResult.data?.impact_social || null,
        impact_environmental: existingResult.data?.impact_environmental || null,
        management_notes: existingResult.data?.management_notes || null,
        pending_catalyst: pendingCatalyst,
        reason_to_buy: reasonToBuy,
        analyst_rating_summary: analystSummary,
        analyst_upside_pct: analystUpside,
        insider_buy_value_6m: toNumber(insiderStats?.totalBuyValue),
        revenue_growth_yoy: revenueGrowth,
        ev_to_sales: evToSales,
        updated_at: new Date().toISOString(),
      };

      const scores = scoreCompany({ ...existingResult.data, ...merged });
      const payload = { ...merged, ...scores };

      await supabase.from('companies').upsert(payload, { onConflict: 'symbol' });
    }

    await supabase.from('update_log').insert({
      source: 'fmp',
      message: `Refreshed ${target.length} symbols`,
    });

    return NextResponse.json({ message: `Refreshed ${target.length} companies.` });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown refresh error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
