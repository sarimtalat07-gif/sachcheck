import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Flag,
  Globe,
  Link2,
  Phone,
  SearchCheck,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { DEMO_PRESETS } from '../data/presets.js';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text, highlights = []) {
  if (!text) return null;
  const phrases = Array.from(
    new Set(highlights.map((h) => h.phrase).filter((p) => p && p.length > 1)),
  ).sort((a, b) => b.length - a.length);

  if (phrases.length === 0) return text;

  const regex = new RegExp(`(${phrases.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(regex);
  const lowerSet = new Set(phrases.map((p) => p.toLowerCase()));

  return parts.map((part, idx) =>
    lowerSet.has(part.toLowerCase()) ? (
      <mark key={`${idx}-${part}`} className="hl-mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={`${idx}-txt`}>{part}</React.Fragment>
    ),
  );
}

export default function ScannerPanel({
  inputState,
  setInputState,
  result,
  loading,
  error,
  onAnalyze,
  onNotifyFamily,
  onReportScam,
}) {
  const [guidanceLang, setGuidanceLang] = useState('romanUrdu');
  const [notifying, setNotifying] = useState(false);
  const [reporting, setReporting] = useState(false);

  const meterColor = useMemo(() => {
    if (!result) return '#10b981';
    if (result.riskScore >= 60) return '#ef4444';
    if (result.riskScore >= 30) return '#f59e0b';
    return '#10b981';
  }, [result]);

  const verdictLabel = useMemo(() => {
    if (!result) return '';
    if (result.verdict === 'HIGH_RISK_SCAM') return 'High Risk Scam / Fraud';
    if (result.verdict === 'SUSPICIOUS') return 'Suspicious — Verify First';
    return 'Looks Safe';
  }, [result]);

  const handlePreset = (preset) => {
    const next = {
      text: preset.text,
      url: preset.url,
      sender: preset.sender,
    };
    setInputState(next);
    onAnalyze(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAnalyze(inputState);
  };

  const handleSpeak = () => {
    if (!result || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const lines = result.guidance?.[guidanceLang] || result.guidance?.en || [];
    const spokenText = `${verdictLabel}. Risk score ${result.riskScore} out of 100. ${lines.join(' ')}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = guidanceLang === 'urdu' ? 'ur-PK' : 'en-US';
    utterance.rate = 0.96;
    window.speechSynthesis.speak(utterance);
  };

  const triggerNotify = async () => {
    if (!result) return;
    setNotifying(true);
    try {
      await onNotifyFamily(result);
    } finally {
      setNotifying(false);
    }
  };

  const triggerReport = async () => {
    if (!result) return;
    setReporting(true);
    try {
      await onReportScam(result, inputState);
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="grid-2">
      {/* Left: Input Form */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <SearchCheck size={19} color="#10b981" />
            Paste Suspicious WhatsApp / SMS / Link
          </h2>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Try a live Pakistani scam preset or paste any <strong>Roman Urdu</strong>,{' '}
          <strong>اردو</strong>, or <strong>English</strong> message:
        </p>

        <div className="presets-wrap">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-chip"
              onClick={() => handlePreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <label className="label" htmlFor="scam-message">
            Message Text (WhatsApp / SMS / Forwarded Post)
          </label>
          <textarea
            id="scam-message"
            className="textarea"
            dir="auto"
            placeholder="e.g. Aapka JazzCash account band ho jaye ga, abhi OTP batayein... or paste Urdu text"
            value={inputState.text}
            onChange={(e) => setInputState((prev) => ({ ...prev, text: e.target.value }))}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                onAnalyze(inputState);
              }
            }}
          />

          <div className="row-2">
            <div>
              <label className="label" htmlFor="scam-url">
                <Link2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Suspicious Link (optional)
              </label>
              <input
                id="scam-url"
                className="input"
                type="text"
                placeholder="e.g. http://bisp-claim.xyz"
                value={inputState.url}
                onChange={(e) => setInputState((prev) => ({ ...prev, url: e.target.value }))}
              />
            </div>
            <div>
              <label className="label" htmlFor="scam-sender">
                <Phone size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Sender / Number (optional)
              </label>
              <input
                id="scam-sender"
                className="input"
                type="text"
                placeholder="e.g. 0301-8841290 or 8171"
                value={inputState.sender}
                onChange={(e) => setInputState((prev) => ({ ...prev, sender: e.target.value }))}
              />
            </div>
          </div>

          {error && (
            <div
              style={{
                marginTop: 12,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--danger-soft)',
                border: '1px solid rgba(239,68,68,0.4)',
                color: '#fecaca',
                fontSize: '0.84rem',
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <SearchCheck size={17} />
              {loading ? 'Analyzing...' : 'Analyze Scam Risk'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setInputState({ text: '', url: '', sender: '' })}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* Right: Results */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <ShieldAlert size={19} color="#38bdf8" />
            Threat Intelligence Verdict
          </h2>
          {result && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleSpeak}
              title="Read safety advice aloud"
            >
              <Volume2 size={14} />
              Listen
            </button>
          )}
        </div>

        {!result ? (
          <div className="empty-state">
            <ShieldAlert size={40} style={{ opacity: 0.45, marginBottom: 10 }} />
            <p style={{ margin: 0, fontWeight: 600, color: '#cbd5e1' }}>
              Ready to inspect Urdu, Roman Urdu &amp; English messages
            </p>
            <p style={{ margin: '6px 0 0', fontSize: '0.83rem' }}>
              Click any preset chip on the left or paste a suspicious WhatsApp forward to see live
              risk scoring, highlighted red flags, and elder-friendly alerts.
            </p>
          </div>
        ) : (
          <div>
            <div className={`verdict-box ${result.verdict}`}>
              <div className="verdict-header">
                <span className="verdict-badge" style={{ color: meterColor }}>
                  {result.verdict === 'HIGH_RISK_SCAM' && <ShieldAlert size={18} />}
                  {result.verdict === 'SUSPICIOUS' && <AlertTriangle size={18} />}
                  {result.verdict === 'SAFE' && <CheckCircle2 size={18} />}
                  {verdictLabel}
                </span>
                <span className="score-number" style={{ color: meterColor }}>
                  {result.riskScore}
                  <span style={{ fontSize: '0.85rem', opacity: 0.75 }}>/100</span>
                </span>
              </div>

              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{ width: `${result.riskScore}%`, background: meterColor }}
                />
              </div>

              <div className="meta-chips">
                <span className="meta-chip">
                  <Globe size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {result.language?.primary}
                </span>
                <span className="meta-chip">{result.category}</span>
                {result.aiEnhanced && (
                  <span className="meta-chip" style={{ color: '#7dd3fc' }}>
                    <Sparkles size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    AI Verified
                  </span>
                )}
              </div>
            </div>

            {result.aiSummary && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(56, 189, 248, 0.1)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  fontSize: '0.84rem',
                  marginBottom: 14,
                }}
              >
                <strong style={{ color: '#7dd3fc', display: 'block', marginBottom: 4 }}>
                  Gemini Context Check
                </strong>
                {result.aiSummary}
              </div>
            )}

            {inputState.text && (
              <>
                <span className="label">Highlighted Red Flags in Message</span>
                <div className="highlighted-preview" dir="auto">
                  {renderHighlightedText(inputState.text, result.highlights)}
                </div>
              </>
            )}

            {result.highlights?.length > 0 && (
              <>
                <span className="label">Why It Was Flagged ({result.highlights.length})</span>
                <div className="signal-list">
                  {result.highlights.map((item, idx) => (
                    <div key={`${item.phrase}-${idx}`} className="signal-item">
                      <span className="signal-phrase">“{item.phrase}”</span>
                      <div style={{ color: '#cbd5e1' }}>{item.reason}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div>
              <span className="label">What To Do Next</span>
              <div className="lang-pills">
                <button
                  type="button"
                  className={`lang-pill ${guidanceLang === 'romanUrdu' ? 'active' : ''}`}
                  onClick={() => setGuidanceLang('romanUrdu')}
                >
                  Roman Urdu
                </button>
                <button
                  type="button"
                  className={`lang-pill ${guidanceLang === 'urdu' ? 'active' : ''}`}
                  onClick={() => setGuidanceLang('urdu')}
                >
                  اردو (Urdu)
                </button>
                <button
                  type="button"
                  className={`lang-pill ${guidanceLang === 'en' ? 'active' : ''}`}
                  onClick={() => setGuidanceLang('en')}
                >
                  English
                </button>
              </div>
              <ul className={`guidance-list ${guidanceLang === 'urdu' ? 'urdu-text' : ''}`}>
                {(result.guidance?.[guidanceLang] || []).map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              {result.verdict !== 'SAFE' && (
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={notifying}
                  onClick={triggerNotify}
                >
                  <BellRing size={16} />
                  {notifying ? 'Sending Alert...' : 'Warn Family Circle (DNotifier)'}
                </button>
              )}
              {result.verdict !== 'SAFE' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={reporting}
                  onClick={triggerReport}
                >
                  <Flag size={16} />
                  {reporting ? 'Reporting...' : 'Add to Lahore Scam Radar'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
