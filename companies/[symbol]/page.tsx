import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase';
import { formatCompactCurrency, formatCurrency, formatPercent } from '@/lib/format';
import { ScoreBreakdown } from '@/components/ScoreBreakdown';

export default async function CompanyDetail({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const supabase = getSupabaseServerClient();
  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('symbol', symbol.toUpperCase())
    .single();

  if (!company) notFound();

  return (
    <div className="two-col">
      <div className="grid">
        <div className="card">
          <Link href="/" className="muted small">← Back to dashboard</Link>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', marginTop: 12 }}>
            <div>
              <h1 style={{ marginBottom: 8 }}>{company.name}</h1>
              <div className="muted">{company.symbol} • {company.exchange} • {company.sector || 'Unclassified'}</div>
            </div>
            <div className="score-pill" style={{ fontSize: '1.1rem' }}>{company.score_total || 0}</div>
          </div>
          <p className="muted" style={{ lineHeight: 1.7 }}>{company.description || 'No company description loaded yet.'}</p>
          <div className="grid kpi-grid">
            <div className="list-item"><div className="muted small">Revenue TTM</div><strong>{formatCompactCurrency(company.revenue_ttm, company.currency || 'CAD')}</strong></div>
            <div className="list-item"><div className="muted small">Market cap</div><strong>{formatCompactCurrency(company.market_cap, company.currency || 'CAD')}</strong></div>
            <div className="list-item"><div className="muted small">Revenue growth</div><strong>{formatPercent(company.revenue_growth_yoy)}</strong></div>
            <div className="list-item"><div className="muted small">EV / Sales</div><strong>{company.ev_to_sales?.toFixed(2) ?? '—'}x</strong></div>
          </div>
        </div>

        <div className="card">
          <h2>Why it may matter</h2>
          <div className="list">
            <div className="list-item"><strong>Social impact</strong><div className="muted small" style={{ marginTop: 6 }}>{company.impact_social || 'No social impact thesis entered yet.'}</div></div>
            <div className="list-item"><strong>Environmental impact</strong><div className="muted small" style={{ marginTop: 6 }}>{company.impact_environmental || 'No environmental impact thesis entered yet.'}</div></div>
            <div className="list-item"><strong>Management team</strong><div className="muted small" style={{ marginTop: 6 }}>{company.management_notes || 'No management notes entered yet.'}</div></div>
            <div className="list-item"><strong>Pending catalyst</strong><div className="muted small" style={{ marginTop: 6 }}>{company.pending_catalyst || 'No catalyst entered yet.'}</div></div>
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Score breakdown</h2>
          <div className="list">
            <ScoreBreakdown label="Impact" score={company.score_impact} />
            <ScoreBreakdown label="Multiples" score={company.score_multiples} />
            <ScoreBreakdown label="Growth" score={company.score_growth} />
            <ScoreBreakdown label="Management" score={company.score_management} />
            <ScoreBreakdown label="Insider buying" score={company.score_insider} />
            <ScoreBreakdown label="Analyst view" score={company.score_analyst} />
            <ScoreBreakdown label="Catalyst" score={company.score_catalyst} />
            <ScoreBreakdown label="Reason to buy" score={company.score_reason} />
          </div>
        </div>

        <div className="card">
          <h2>Market context</h2>
          <div className="list">
            <div className="list-item"><strong>Analyst sentiment</strong><div className="muted small" style={{ marginTop: 6 }}>{company.analyst_rating_summary || 'Limited coverage'}</div></div>
            <div className="list-item"><strong>Analyst upside</strong><div className="muted small" style={{ marginTop: 6 }}>{formatPercent(company.analyst_upside_pct)}</div></div>
            <div className="list-item"><strong>Insider buying (6m)</strong><div className="muted small" style={{ marginTop: 6 }}>{formatCurrency(company.insider_buy_value_6m, company.currency || 'CAD')}</div></div>
            <div className="list-item"><strong>Reasons to buy</strong><div className="muted small" style={{ marginTop: 6 }}>{company.reason_to_buy?.join(', ') || 'None tagged yet'}</div></div>
            <div className="list-item"><strong>Last updated</strong><div className="muted small" style={{ marginTop: 6 }}>{company.updated_at ? new Date(company.updated_at).toLocaleString('en-CA') : '—'}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
