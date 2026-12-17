import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const SEED_FILE = path.join(DATA_DIR, 'store.json');
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const STORE_FILE = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'sachcheck-store.json')
  : SEED_FILE;

const DEFAULT_STATE = {
  stats: {
    totalScans: 142,
    scamsBlocked: 89,
    alertsDispatched: 34,
  },
  scams: [
    {
      id: 'scam-1',
      title: 'JazzCash Account Biometric Block (0301 Personal Number)',
      snippet:
        'Aapka JazzCash account aaj raat 12 baje band ho jaye ga. Fori tasdeeq ke liye 0301-8841290 par rabta karein aur OTP batayein.',
      category: 'Mobile Wallet & Banking Fraud',
      language: 'Roman Urdu',
      riskScore: 94,
      city: 'Lahore',
      reportsCount: 27,
      createdAt: '2026-12-17T18:10:00.000Z',
    },
    {
      id: 'scam-2',
      title: 'Fake BISP 25,000 Relief Portal (.xyz Link)',
      snippet:
        'مبارک ہو! بے نظیر انکم سپورٹ کی طرف سے 25,000 روپے امداد منظور ہو گئی ہے۔ ابھی bisp-relief-claim.xyz پر شناختی کارڈ درج کریں۔',
      category: 'Fake Govt Subsidy / Prize Scam',
      language: 'Urdu (اردو)',
      riskScore: 98,
      city: 'Multan / Lahore',
      reportsCount: 41,
      createdAt: '2026-12-17T15:35:00.000Z',
    },
    {
      id: 'scam-3',
      title: 'Work-From-Home Registration Fee Trap',
      snippet:
        'Ghar baithe rozana 4,500 kamayein! Sirf 1,200 registration fee Easypaisa par bhejein aur WhatsApp group join karein.',
      category: 'Fake Job / Advance-Fee Phishing',
      language: 'Roman Urdu',
      riskScore: 86,
      city: 'Rawalpindi',
      reportsCount: 19,
      createdAt: '2026-12-17T12:00:00.000Z',
    },
    {
      id: 'scam-4',
      title: 'Viral PTA SIM Shutdown Chain Hoax',
      snippet:
        'URGENT: Kal raat 10 baje ke baad PTA tamam unverified SIMs band kar raha hai. Yeh message 10 logon ko fori forward karein.',
      category: 'Viral Misinformation / Chain Hoax',
      language: 'Roman Urdu',
      riskScore: 72,
      city: 'Karachi / Lahore',
      reportsCount: 15,
      createdAt: '2026-12-16T21:20:00.000Z',
    },
  ],
  subscribers: [
    {
      id: 'sub-1',
      name: 'Ammi (Home)',
      relation: 'Mother',
      channel: 'WhatsApp',
      contact: '+92 300 412XXXX',
      language: 'Urdu + Roman Urdu',
      active: true,
    },
    {
      id: 'sub-2',
      name: 'Abbu (Retired)',
      relation: 'Father',
      channel: 'SMS Alert',
      contact: '+92 321 948XXXX',
      language: 'Urdu (اردو)',
      active: true,
    },
    {
      id: 'sub-3',
      name: 'Lahore Hostel Group',
      relation: 'Community',
      channel: 'DNotifier Webhook',
      contact: 'hostel-safety-channel',
      language: 'Roman Urdu',
      active: true,
    },
  ],
  alerts: [
    {
      id: 'alert-1',
      title: 'Blocked: JazzCash Fake Helpline Scam',
      message:
        '⚠️ KHABARDAR: JazzCash kabhi 0301 number se OTP nahi maangta. Agar call aaye to foran band kar dein.',
      category: 'Mobile Wallet & Banking Fraud',
      riskScore: 94,
      recipientsCount: 3,
      channels: ['WhatsApp', 'SMS Alert', 'DNotifier Webhook'],
      webhookDelivered: false,
      createdAt: '2026-12-17T18:15:00.000Z',
    },
  ],
};

function ensureStoreDir() {
  const dir = path.dirname(STORE_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function readStore() {
  try {
    ensureStoreDir();
    if (!fs.existsSync(STORE_FILE)) {
      let initial = structuredClone(DEFAULT_STATE);
      if (IS_SERVERLESS && fs.existsSync(SEED_FILE)) {
        try {
          initial = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
        } catch {
          initial = structuredClone(DEFAULT_STATE);
        }
      }
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function writeStore(nextState) {
  try {
    ensureStoreDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(nextState, null, 2), 'utf8');
  } catch {
    // Non-fatal fallback in restricted serverless environments
  }
  return nextState;
}
