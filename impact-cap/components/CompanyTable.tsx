import Link from 'next/link';
import { CompanyRow } from '@/lib/types';
import { formatCompactCurrency, formatPercent } from '@/lib/format';

export function CompanyTable({ companies }: { companies: CompanyRow[] }) {
  return (
    <div className="table-wrap card">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Score</th>
            <th>Revenue TTM</th>
            <th>Growth</th>
            <th>EV/Sales</th>
            <th>Analyst</th>
            <th>Reasons</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id}>
              <td>
                <Link href={`/companies/${company.symbol}`}>
                  <strong>{company.name}</strong>
                  <div className="muted small">
                    {company.symbol} • {company.exchange} • {company.sector || 'Unclassified'}
                  </div>
                </Link>
              </td>
              <td>
                <span className="score-pill">{company.score_total ?? 0}</span>
              </td>
              <td>{formatCompactCurrency(company.revenue_ttm, company.currency || 'CAD')}</td>
              <td>{formatPercent(company.revenue_growth_yoy)}</td>
              <td>{company.ev_to_sales?.toFixed(2) ?? '—'}x</td>
              <td>{company.analyst_rating_summary || 'Limited coverage'}</td>
              <td>{company.reason_to_buy?.join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
