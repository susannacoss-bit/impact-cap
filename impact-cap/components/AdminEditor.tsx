'use client';

import { useState } from 'react';
import type { CompanyRow } from '@/lib/types';

export function AdminEditor({ companies }: { companies: CompanyRow[] }) {
  const [selectedId, setSelectedId] = useState(companies[0]?.id || '');
  const [adminToken, setAdminToken] = useState('');
  const [form, setForm] = useState({
    impact_social: companies[0]?.impact_social || '',
    impact_environmental: companies[0]?.impact_environmental || '',
    management_notes: companies[0]?.management_notes || '',
    pending_catalyst: companies[0]?.pending_catalyst || '',
    reason_to_buy: companies[0]?.reason_to_buy?.join(', ') || '',
  });
  const [message, setMessage] = useState('');

  function hydrate(companyId: string) {
    const company = companies.find((item) => item.id === companyId);
    if (!company) return;
    setSelectedId(company.id);
    setForm({
      impact_social: company.impact_social || '',
      impact_environmental: company.impact_environmental || '',
      management_notes: company.management_notes || '',
      pending_catalyst: company.pending_catalyst || '',
      reason_to_buy: company.reason_to_buy?.join(', ') || '',
    });
  }

  async function save() {
    setMessage('Saving…');
    const res = await fetch('/api/admin/companies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': adminToken,
      },
      body: JSON.stringify({
        id: selectedId,
        ...form,
      }),
    });

    const json = await res.json();
    setMessage(json.message || 'Saved');
  }

  return (
    <div className="card">
      <h2>Admin editor</h2>
      <p className="muted">Use this to add the judgment layer that APIs miss: impact, catalysts, management quality, and the reason to buy.</p>

      <div className="form-grid">
        <div>
          <label className="small muted">Admin token</label>
          <input className="input" value={adminToken} onChange={(e) => setAdminToken(e.target.value)} type="password" />
        </div>
        <div>
          <label className="small muted">Company</label>
          <select className="select" value={selectedId} onChange={(e) => hydrate(e.target.value)}>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>{company.symbol} — {company.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid" style={{ marginTop: 12 }}>
        <div>
          <label className="small muted">Social impact</label>
          <textarea className="textarea" rows={4} value={form.impact_social} onChange={(e) => setForm({ ...form, impact_social: e.target.value })} />
        </div>
        <div>
          <label className="small muted">Environmental impact</label>
          <textarea className="textarea" rows={4} value={form.impact_environmental} onChange={(e) => setForm({ ...form, impact_environmental: e.target.value })} />
        </div>
        <div>
          <label className="small muted">Management notes</label>
          <textarea className="textarea" rows={4} value={form.management_notes} onChange={(e) => setForm({ ...form, management_notes: e.target.value })} />
        </div>
        <div>
          <label className="small muted">Pending catalyst</label>
          <textarea className="textarea" rows={4} value={form.pending_catalyst} onChange={(e) => setForm({ ...form, pending_catalyst: e.target.value })} />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label className="small muted">Reason to buy (comma separated)</label>
        <input className="input" value={form.reason_to_buy} onChange={(e) => setForm({ ...form, reason_to_buy: e.target.value })} />
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16, alignItems: 'center' }}>
        <button className="button" onClick={save}>Save & rescore</button>
        <span className="muted small">{message}</span>
      </div>
    </div>
  );
}
