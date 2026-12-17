import React, { useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, Radar, Search } from 'lucide-react';

export default function ScamRadar({ scams, onInspectScam }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const categories = useMemo(() => {
    const set = new Set(scams.map((s) => s.category));
    return ['all', ...Array.from(set)];
  }, [scams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scams.filter((item) => {
      const catOk = category === 'all' || item.category === category;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [scams, query, category]);

  return (
    <div className="card">
      <div className="card-header" style={{ flexWrap: 'wrap' }}>
        <h2 className="card-title">
          <Radar size={19} color="#38bdf8" />
          Lahore &amp; Pakistan Community Scam Radar
        </h2>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 32, width: 220 }}
              placeholder="Search JazzCash, BISP, Lahore..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 220 }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Threat Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="feed-list">
        {filtered.length === 0 ? (
          <div className="empty-state">No matching scam reports found.</div>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="feed-item">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginBottom: 8,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.title}</div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span
                    className="meta-chip"
                    style={{
                      color: item.riskScore >= 80 ? '#fca5a5' : '#fcd34d',
                      borderColor: 'rgba(239,68,68,0.35)',
                    }}
                  >
                    Risk {item.riskScore}/100
                  </span>
                  <span className="meta-chip">{item.language}</span>
                </div>
              </div>

              <p
                dir="auto"
                style={{
                  margin: '0 0 10px',
                  fontSize: '0.88rem',
                  color: '#cbd5e1',
                  background: 'rgba(255,255,255,0.02)',
                  padding: '9px 11px',
                  borderRadius: 8,
                }}
              >
                “{item.snippet}”
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: 12 }}>
                  <span>
                    <MapPin size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                    {item.city}
                  </span>
                  <span>Category: {item.category}</span>
                  <span>Reports: {item.reportsCount}</span>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onInspectScam(item)}
                >
                  Inspect in Scanner
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
