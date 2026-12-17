import React, { useEffect, useState } from 'react';
import { BellRing, Radar, SearchCheck, ShieldCheck } from 'lucide-react';
import ScannerPanel from './components/ScannerPanel.jsx';
import FamilyAlertHub from './components/FamilyAlertHub.jsx';
import ScamRadar from './components/ScamRadar.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('scanner');
  const [inputState, setInputState] = useState({ text: '', url: '', sender: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({ totalScans: 0, scamsBlocked: 0, alertsDispatched: 0 });
  const [scams, setScams] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3600);
  };

  const loadHubData = async () => {
    try {
      const [scamsRes, subsRes, alertsRes] = await Promise.all([
        fetch('/api/scams'),
        fetch('/api/subscribers'),
        fetch('/api/alerts'),
      ]);
      if (scamsRes.ok) {
        const d = await scamsRes.json();
        setScams(d.scams || []);
        if (d.stats) setStats(d.stats);
      }
      if (subsRes.ok) {
        const d = await subsRes.json();
        setSubscribers(d.subscribers || []);
      }
      if (alertsRes.ok) {
        const d = await alertsRes.json();
        setAlerts(d.alerts || []);
        if (d.stats) setStats(d.stats);
      }
    } catch {
      // Initial load failure handled silently in UI
    }
  };

  useEffect(() => {
    loadHubData();
  }, []);

  const handleAnalyze = async (payload) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not analyze content.');
        return;
      }
      setResult(data);
      if (data.stats) setStats(data.stats);
    } catch {
      setError('Cannot reach SachCheck server. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleNotifyFamily = async (scanResult) => {
    const res = await fetch('/api/alerts/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Blocked: ${scanResult.category}`,
        message: scanResult.elderWarningMessage,
        category: scanResult.category,
        riskScore: scanResult.riskScore,
      }),
    });
    const data = await res.json();
    if (res.ok && data.alert) {
      setAlerts((prev) => [data.alert, ...prev]);
      if (data.stats) setStats(data.stats);
      showToast(`Alert dispatched to ${data.alert.recipientsCount} Family Circle recipients!`);
    }
  };

  const handleDispatchCustomAlert = async (payload) => {
    const res = await fetch('/api/alerts/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.alert) {
      setAlerts((prev) => [data.alert, ...prev]);
      if (data.stats) setStats(data.stats);
      showToast(`Broadcast sent to ${data.alert.recipientsCount} recipients.`);
    }
  };

  const handleReportScam = async (scanResult, currentInput) => {
    const res = await fetch('/api/scams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${scanResult.category} (${scanResult.language?.primary || 'Mixed'})`,
        snippet: currentInput.text || currentInput.url,
        category: scanResult.category,
        language: scanResult.language?.primary || 'Roman Urdu',
        riskScore: scanResult.riskScore,
        city: 'Lahore',
      }),
    });
    const data = await res.json();
    if (res.ok && data.scam) {
      setScams((prev) => [data.scam, ...prev]);
      showToast('Added to Lahore & Pakistan Community Scam Radar!');
    }
  };

  const handleAddSubscriber = async (subPayload) => {
    const res = await fetch('/api/subscribers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subPayload),
    });
    const data = await res.json();
    if (res.ok && data.subscribers) {
      setSubscribers(data.subscribers);
      showToast(`Added ${subPayload.name} to Family Circle.`);
    }
  };

  const handleRemoveSubscriber = async (id) => {
    const res = await fetch(`/api/subscribers/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok && data.subscribers) {
      setSubscribers(data.subscribers);
    }
  };

  const handleInspectScam = (item) => {
    const next = { text: item.snippet, url: '', sender: '' };
    setInputState(next);
    setActiveTab('scanner');
    handleAnalyze(next);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1>
              SachCheck <span className="brand-urdu">سچ چیک</span>
            </h1>
            <p>Urdu, Roman Urdu &amp; English Scam Shield + DNotifier Family Alert Hub</p>
          </div>
        </div>

        <div className="stats-strip">
          <div className="stat-pill">
            <span>Scans</span>
            <strong>{stats.totalScans}</strong>
          </div>
          <div className="stat-pill">
            <span>Threats Flagged</span>
            <strong style={{ color: '#fca5a5' }}>{stats.scamsBlocked}</strong>
          </div>
          <div className="stat-pill">
            <span>Family Alerts</span>
            <strong style={{ color: '#6ee7b7' }}>{stats.alertsDispatched}</strong>
          </div>
        </div>
      </header>

      <nav className="nav-tabs" aria-label="Main sections">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'scanner' ? 'active' : ''}`}
          onClick={() => setActiveTab('scanner')}
        >
          <SearchCheck size={17} />
          Scam &amp; Link Scanner
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'alerts' ? 'active' : ''}`}
          onClick={() => setActiveTab('alerts')}
        >
          <BellRing size={17} />
          Family Alert Hub
          <span className="badge-count">{subscribers.length}</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'radar' ? 'active' : ''}`}
          onClick={() => setActiveTab('radar')}
        >
          <Radar size={17} />
          Lahore Scam Radar
          <span className="badge-count">{scams.length}</span>
        </button>
      </nav>

      {activeTab === 'scanner' && (
        <ScannerPanel
          inputState={inputState}
          setInputState={setInputState}
          result={result}
          loading={loading}
          error={error}
          onAnalyze={handleAnalyze}
          onNotifyFamily={handleNotifyFamily}
          onReportScam={handleReportScam}
        />
      )}

      {activeTab === 'alerts' && (
        <FamilyAlertHub
          subscribers={subscribers}
          alerts={alerts}
          onAddSubscriber={handleAddSubscriber}
          onRemoveSubscriber={handleRemoveSubscriber}
          onDispatchCustomAlert={handleDispatchCustomAlert}
        />
      )}

      {activeTab === 'radar' && (
        <ScamRadar scams={scams} onInspectScam={handleInspectScam} />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
