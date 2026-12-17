import React, { useState } from 'react';
import { BellRing, CheckCircle, Plus, Send, Trash2, Users, Webhook } from 'lucide-react';

export default function FamilyAlertHub({
  subscribers,
  alerts,
  onAddSubscriber,
  onRemoveSubscriber,
  onDispatchCustomAlert,
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Parent');
  const [channel, setChannel] = useState('WhatsApp');
  const [contact, setContact] = useState('');
  const [language, setLanguage] = useState('Urdu + Roman Urdu');

  const [alertTitle, setAlertTitle] = useState('Khabardar: Naya JazzCash / BISP Scam Alert');
  const [alertMessage, setAlertMessage] = useState(
    '⚠️ KHABARDAR: Kisi bhi anjaan number ya link par apna OTP, MPIN, ya CNIC number na dein. Tasdeeq ke liye family group mein pooch lein.',
  );
  const [webhookUrl, setWebhookUrl] = useState('');
  const [sending, setSending] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    await onAddSubscriber({ name, relation, channel, contact, language });
    setName('');
    setContact('');
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!alertMessage.trim()) return;
    setSending(true);
    try {
      await onDispatchCustomAlert({
        title: alertTitle,
        message: alertMessage,
        category: 'Family Protection Broadcast',
        riskScore: 90,
        customWebhookUrl: webhookUrl,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid-2">
      {/* Left: Family Guardian Circle + Broadcast */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Users size={19} color="#10b981" />
              Family Guardian Circle ({subscribers.length})
            </h2>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
            Protect elders, parents, and hostel groups. When SachCheck detects a high-risk scam,
            one click broadcasts an Urdu/Roman Urdu warning to everyone below.
          </p>

          <form onSubmit={handleAdd} style={{ marginBottom: 16 }}>
            <div className="row-2">
              <div>
                <label className="label">Member / Group Name</label>
                <input
                  className="input"
                  placeholder="e.g. Dadi Jaan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Relation</label>
                <select
                  className="select"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                >
                  <option value="Parent">Parent</option>
                  <option value="Elder">Elder</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Community">Campus / Hostel Group</option>
                </select>
              </div>
            </div>

            <div className="row-2">
              <div>
                <label className="label">Alert Channel</label>
                <select
                  className="select"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="SMS Alert">SMS Alert</option>
                  <option value="DNotifier Webhook">DNotifier Webhook</option>
                </select>
              </div>
              <div>
                <label className="label">Phone / Handle</label>
                <input
                  className="input"
                  placeholder="+92 300 1234567"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
            </div>

            <div className="row-2" style={{ alignItems: 'end' }}>
              <div>
                <label className="label">Preferred Language</label>
                <select
                  className="select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="Urdu + Roman Urdu">Urdu + Roman Urdu</option>
                  <option value="Urdu (اردو)">Urdu (اردو)</option>
                  <option value="Roman Urdu">Roman Urdu</option>
                  <option value="English">English</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
                <Plus size={16} />
                Add to Circle
              </button>
            </div>
          </form>

          <div className="feed-list">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="feed-item"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    {sub.name}{' '}
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                      ({sub.relation})
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {sub.channel} • {sub.contact} • {sub.language}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onRemoveSubscriber(sub.id)}
                  title="Remove subscriber"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Broadcast & Alert Log */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <BellRing size={19} color="#f59e0b" />
              Dispatch Elder-Safe Alert
            </h2>
          </div>

          <form onSubmit={handleBroadcast}>
            <label className="label">Alert Headline</label>
            <input
              className="input"
              value={alertTitle}
              onChange={(e) => setAlertTitle(e.target.value)}
            />

            <label className="label" style={{ marginTop: 12 }}>
              Warning Message (Roman Urdu / Urdu)
            </label>
            <textarea
              className="textarea"
              style={{ minHeight: 86 }}
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
            />

            <label className="label" style={{ marginTop: 12 }}>
              <Webhook size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Optional Live Webhook URL (Discord / Slack / DNotifier)
            </label>
            <input
              className="input"
              type="url"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />

            <button
              type="submit"
              className="btn btn-danger"
              style={{ marginTop: 14, width: '100%' }}
              disabled={sending}
            >
              <Send size={16} />
              {sending ? 'Dispatching...' : `Broadcast Warning to ${subscribers.length} Recipients`}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <CheckCircle size={18} color="#38bdf8" />
              Dispatched Alert Log ({alerts.length})
            </h2>
          </div>
          <div className="feed-list">
            {alerts.map((al) => (
              <div key={al.id} className="feed-item">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <strong style={{ fontSize: '0.9rem', color: '#fca5a5' }}>{al.title}</strong>
                  <span className="meta-chip" style={{ fontSize: '0.72rem' }}>
                    {al.recipientsCount} notified
                  </span>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: '0.84rem', color: '#cbd5e1' }}>
                  {al.message}
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span>Channels: {(al.channels || []).join(', ')}</span>
                  {al.webhookDelivered && <span style={{ color: '#6ee7b7' }}>• Live Webhook Delivered</span>}
                  <span>• {new Date(al.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
