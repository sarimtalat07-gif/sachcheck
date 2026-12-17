import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { analyzeWithOptionalAI } from './analyzer.js';
import { readStore, writeStore } from './store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  const store = readStore();
  res.json({
    ok: true,
    service: 'SachCheck API',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    webhookConfigured: Boolean(process.env.ALERT_WEBHOOK_URL?.trim()),
    stats: store.stats,
  });
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { text = '', url = '', sender = '' } = req.body || {};
    if (!String(text).trim() && !String(url).trim() && !String(sender).trim()) {
      return res.status(400).json({
        error: 'Please paste a message, URL, or sender number to analyze.',
      });
    }

    const result = await analyzeWithOptionalAI({ text, url, sender });

    const store = readStore();
    store.stats.totalScans += 1;
    if (result.verdict !== 'SAFE') {
      store.stats.scamsBlocked += 1;
    }
    writeStore(store);

    return res.json({
      ...result,
      stats: store.stats,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Analysis failed' });
  }
});

app.get('/api/scams', (req, res) => {
  const { category = 'all', q = '' } = req.query;
  const store = readStore();
  const query = String(q).trim().toLowerCase();

  const filtered = store.scams.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.snippet.toLowerCase().includes(query) ||
      item.city.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  res.json({ scams: filtered, stats: store.stats });
});

app.post('/api/scams', (req, res) => {
  const { title, snippet, category, language = 'Roman Urdu', riskScore = 75, city = 'Lahore' } =
    req.body || {};

  if (!String(snippet || '').trim()) {
    return res.status(400).json({ error: 'Scam message snippet is required.' });
  }

  const store = readStore();
  const entry = {
    id: `scam-${Date.now()}`,
    title: String(title || `${category || 'Reported'} Alert`).trim().slice(0, 90),
    snippet: String(snippet).trim().slice(0, 400),
    category: String(category || 'Mobile Wallet & Banking Fraud'),
    language: String(language),
    riskScore: Math.max(0, Math.min(100, Number(riskScore) || 75)),
    city: String(city || 'Lahore').trim(),
    reportsCount: 1,
    createdAt: new Date().toISOString(),
  };

  store.scams.unshift(entry);
  store.scams = store.scams.slice(0, 50);
  writeStore(store);

  res.status(201).json({ scam: entry, stats: store.stats });
});

app.get('/api/subscribers', (_req, res) => {
  const store = readStore();
  res.json({ subscribers: store.subscribers });
});

app.post('/api/subscribers', (req, res) => {
  const { name, relation = 'Family', channel = 'WhatsApp', contact, language = 'Roman Urdu' } =
    req.body || {};

  if (!String(name || '').trim() || !String(contact || '').trim()) {
    return res.status(400).json({ error: 'Name and contact handle are required.' });
  }

  const store = readStore();
  const sub = {
    id: `sub-${Date.now()}`,
    name: String(name).trim().slice(0, 50),
    relation: String(relation).trim().slice(0, 30),
    channel: String(channel).trim(),
    contact: String(contact).trim().slice(0, 80),
    language: String(language).trim(),
    active: true,
  };

  store.subscribers.unshift(sub);
  writeStore(store);
  res.status(201).json({ subscriber: sub, subscribers: store.subscribers });
});

app.delete('/api/subscribers/:id', (req, res) => {
  const store = readStore();
  store.subscribers = store.subscribers.filter((s) => s.id !== req.params.id);
  writeStore(store);
  res.json({ subscribers: store.subscribers });
});

app.get('/api/alerts', (_req, res) => {
  const store = readStore();
  res.json({ alerts: store.alerts, stats: store.stats });
});

app.post('/api/alerts/dispatch', async (req, res) => {
  const {
    title = 'Scam Alert from SachCheck',
    message,
    category = 'Suspicious Activity',
    riskScore = 80,
    customWebhookUrl = '',
  } = req.body || {};

  if (!String(message || '').trim()) {
    return res.status(400).json({ error: 'Alert message is required.' });
  }

  const store = readStore();
  const activeSubs = store.subscribers.filter((s) => s.active);
  const channels = Array.from(new Set(activeSubs.map((s) => s.channel)));

  let webhookDelivered = false;
  const targetWebhook = String(customWebhookUrl || process.env.ALERT_WEBHOOK_URL || '').trim();
  if (targetWebhook && /^https?:\/\//i.test(targetWebhook)) {
    try {
      const hookRes = await fetch(targetWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `**${title}**\n${message}\nCategory: ${category} | Risk: ${riskScore}/100`,
          source: 'SachCheck x DNotifier',
          title,
          message,
          category,
          riskScore,
          recipients: activeSubs.map((s) => s.name),
          timestamp: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(4000),
      });
      webhookDelivered = hookRes.ok;
    } catch {
      webhookDelivered = false;
    }
  }

  const alertRecord = {
    id: `alert-${Date.now()}`,
    title: String(title).trim().slice(0, 100),
    message: String(message).trim().slice(0, 450),
    category: String(category),
    riskScore: Number(riskScore) || 80,
    recipientsCount: activeSubs.length,
    channels: channels.length > 0 ? channels : ['In-App Feed'],
    webhookDelivered,
    createdAt: new Date().toISOString(),
  };

  store.alerts.unshift(alertRecord);
  store.alerts = store.alerts.slice(0, 40);
  store.stats.alertsDispatched += 1;
  writeStore(store);

  res.status(201).json({
    alert: alertRecord,
    stats: store.stats,
  });
});

// Serve production Vite build when present
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`SachCheck server running on http://localhost:${PORT}`);
});
