# SachCheck (سچ چیک) — Urdu & Roman Urdu Scam Shield + Family Alert Hub

Built for **Tech Tarka (DSN On Campus × MLH × DEV × DNotifier)** at **CEGA NASTP, Lahore**.

## The Problem
Millions of students, parents, and small businesses in Pakistan receive fraudulent WhatsApp/SMS messages in **Roman Urdu** and **Urdu script (`اردو`)**—ranging from JazzCash/Easypaisa OTP traps and fake BISP 25,000 relief links to advance-fee job scams and viral misinformation forwards. Most existing security tools only understand English.

## What SachCheck Does
1. **Multi-Language Scam & Link Scanner (`POST /api/analyze`)**:
   - Detects **Urdu**, **Roman Urdu**, and **English** messages automatically.
   - Scores risk (`0–100`) across 5 local threat categories (Mobile Wallet Fraud, Fake Govt/BISP Prize, Job/Scholarship Advance-Fee Fraud, Lookalike Phishing URLs, Viral Chain Hoaxes).
   - Catches Pakistan-specific red flags: e.g. mentioning *JazzCash* or *Easypaisa* alongside a personal `03XX` number instead of official shortcodes (`4444` / `3737`), or lookalike domains like `bisp-imdad-claim.xyz`.
   - Highlights the exact suspicious phrases inside the message and provides **trilingual safety guidance** (Roman Urdu, Urdu, English) + **Voice Read-Aloud** for elders.
   - Works **100% offline/without API keys** via the deterministic NLP/URL engine, and optionally enhances explanations when `GEMINI_API_KEY` is set.
2. **DNotifier-Style Family Guardian Circle & Alert Hub (`POST /api/alerts/dispatch`)**:
   - Maintain a Family Circle (*Ammi*, *Abbu*, *Hostel Group*) and broadcast clear Urdu/Roman Urdu warnings in one click when a scam is flagged.
   - Supports optional live webhooks (`ALERT_WEBHOOK_URL` or per-broadcast Discord/Slack/DNotifier webhook URL).
3. **Lahore & Pakistan Community Scam Radar (`GET/POST /api/scams`)**:
   - Searchable feed of active regional scams with one-click inspection inside the scanner.

---

## Run Locally

```bash
# 1. Install backend + frontend dependencies
npm install
npm --prefix client install

# 2. Run unit tests
npm test

# 3. Start both Express API (:5000) and Vite React UI (:5173)
npm run dev
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy, use `npm.cmd` instead of `npm`.

### Production Build (Single Server)
```bash
npm run build
npm start
# Serves both API and built React app on http://localhost:5000
```

---

## Push to GitHub & Deploy (Render)
1. Initialize & push:
   ```bash
   git init
   git add .
   git commit -m "feat: SachCheck Urdu & Roman Urdu scam shield + family alert hub"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. Deploy on **Render**:
   - Create a new **Web Service** from your GitHub repo (`render.yaml` is already included).
   - Build Command: `npm run install:all && npm run build`
   - Start Command: `npm start`
   - Optional Env Vars: `GEMINI_API_KEY`, `ALERT_WEBHOOK_URL`

---

## 2-Minute Judge Pitch Guide
1. **Hook (20s):** "Yesterday, how many people in this room saw a forwarded WhatsApp message in Roman Urdu promising BISP money or threatening a JazzCash block? Our parents and grandparents fall for these because scam tools only speak English."
2. **Live Demo (60s):**
   - Click **JazzCash Block (Roman Urdu)** → show score `90+/100`, highlighted `0301-8841290` vs official `4444` shortcode explanation.
   - Click **BISP 25,000 Inaam (اردو)** → show Urdu script detection + `.xyz` impersonation catch + switch guidance to **اردو** and click **Listen**.
   - Click **Warn Family Circle (DNotifier)** → switch to **Family Alert Hub** to show the instant alert dispatched to *Ammi*, *Abbu*, and *Lahore Hostel Group*.
3. **Architecture & Impact (40s):** Zero-failure deterministic NLP/URL engine + optional Gemini AI + webhook alerting, built and deployed live.
