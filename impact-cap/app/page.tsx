import Link from 'next/link';
import { getSupabaseServerClient } from '@/lib/supabase';
import { CompanyTable } from '@/components/CompanyTable';
import { RefreshButton } from '@/components/RefreshButton';
import { formatCompactCurrency } from '@/lib/format';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sector?: string; minScore?: string; reason?: string }>;
}) {
  const params = await searchParams;
  const supabase = getSupabaseServerClient();

  let query = supabase.from('companies').select('*').order('score_total', { ascending: false }).limit(100);

  if (params.q) query = query.or(`name.ilike.%${params.q}%,symbol.ilike.%${params.q}%`);
  if (params.sector) query = query.eq('sector', params.sector);
  if (params.minScore) query = query.gte('score_total', Number(params.minScore));
  if (params.reason) query = query.contains('reason_to_buy', [params.reason]);

  const [{ data: companies }, { data: sectors }, { count }] = await Promise.all([
    query,
    supabase.from('companies').select('sector').not('sector', 'is', null),
    supabase.from('companies').select('*', { count: 'exact', head: true }),
  ]);

  const rows = companies || [];
  const uniqueSectors = Array.from(new Set((sectors || []).map((item) => item.sector).filter(Boolean))).sort();
  const avgScore = rows.length ? Math.round(rows.reduce((sum, item) => sum + (item.score_total || 0), 0) / rows.length) : 0;
  const totalRevenue = rows.reduce((sum, item) => sum + (item.revenue_ttm || 0), 0);
  const topIdea = rows[0];

  return (
    <>
      <section className="hero">
        <div className="card">
          <div className="badge">Canadian microcap impact opportunities</div>
          <h1 style={{ fontSize: '2.4rem', marginBottom: 12 }}>Find public Canadian microcaps with real upside and a credible impact story.</h1>
          <p className="muted" style={{ fontSize: '1.05rem', lineHeight: 1.6 }}>
            impact-cap screens publicly listed Canadian companies with under C$100M in annual revenue, pulls API data, and layers in a transparent investment score out of 100.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
            <RefreshButton />
            <Link href="/admin" className="button secondary">Edit judgment layer</Link>
          </div>
          <p className="footer-note">
            Public dashboard, private admin workflow. Built so you can defend why a company is ranked, not just show a black-box number.
          </p>
        </div>
        <div className="grid kpi-grid">
          <div className="card"><div className="muted small">Universe</div><div className="kpi-value">{count || 0}</div></div>
          <div className="card"><div className="muted small">Avg score</div><div className="kpi-value">{avgScore}</div></div>
          <div className="card"><div className="muted small">Revenue tracked</div><div className="kpi-value">{formatCompactCurrency(totalRevenue)}</div></div>
          <div className="card"><div className="muted small">Top ranked</div><div className="kpi-value">{topIdea?.symbol || '—'}</div></div>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 16 }}>
        <form className="filters" action="/">
          <input className="input" type="text" name="q" placeholder="Search ticker or company" defaultValue={params.q || ''} />
          <select className="select" name="sector" defaultValue={params.sector || ''}>
            <option value="">All sectors</option>
            {uniqueSectors.map((sector) => (
              <option key={sector} value={sector || ''}>{sector}</option>
            ))}
          </select>
          <select className="select" name="minScore" defaultValue={params.minScore || ''}>
            <option value="">Any score</option>
            <option value="60">60+</option>
            <option value="70">70+</option>
            <option value="80">80+</option>
          </select>
          <select className="select" name="reason" defaultValue={params.reason || ''}>
            <option value="">Any thesis</option>
            <option value="undervalued">Undervalued</option>
            <option value="value play">Value play</option>
            <option value="momentum">Momentum</option>
          </select>
          <button className="button" type="submit">Apply</button>
        </form>
      </section>

      <CompanyTable companies={rows} />
    </>
  );
}
