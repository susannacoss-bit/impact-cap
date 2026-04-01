'use client';

import { useState } from 'react';

export function RefreshButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleRefresh() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/refresh', { method: 'POST' });
      const json = await res.json();
      setMessage(json.message || 'Refresh complete');
    } catch {
      setMessage('Refresh failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button className="button" onClick={handleRefresh} disabled={loading}>
        {loading ? 'Refreshing…' : 'Refresh live data'}
      </button>
      {message ? <span className="muted small">{message}</span> : null}
    </div>
  );
}
