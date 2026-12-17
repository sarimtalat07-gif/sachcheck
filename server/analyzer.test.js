import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeContent, analyzeUrl, detectLanguage } from './analyzer.js';

test('detects Roman Urdu JazzCash OTP scam as HIGH_RISK_SCAM', () => {
  const result = analyzeContent({
    text: 'Aapka JazzCash account aaj raat band ho jaye ga. Fori tasdeeq ke liye 0301-9988776 par call karein aur apna OTP batayein.',
  });

  assert.equal(result.verdict, 'HIGH_RISK_SCAM');
  assert.ok(result.riskScore >= 70, `Expected high risk score, got ${result.riskScore}`);
  assert.equal(result.language.primary, 'Roman Urdu');
  assert.equal(result.categoryKey, 'mobile_wallet_fraud');
  assert.ok(result.highlights.length >= 2);
});

test('detects Urdu script BISP prize scam with .xyz link', () => {
  const result = analyzeContent({
    text: 'مبارک ہو! بے نظیر انکم سپورٹ کی طرف سے 25000 روپے امداد منظور ہو گئی ہے۔ ابھی bisp-claim-pk.xyz پر شناختی کارڈ درج کریں۔',
  });

  assert.equal(result.verdict, 'HIGH_RISK_SCAM');
  assert.ok(result.riskScore >= 75);
  assert.match(result.language.primary, /Urdu/);
  assert.ok(result.urls.some((u) => u.impersonatedBrand === 'BISP / Ehsaas'));
});

test('detects lookalike phishing domain and URL shorteners', () => {
  const fakeJazz = analyzeUrl('http://jazzcash-verify-account.xyz/login');
  assert.equal(fakeJazz.isTrustedOfficial, false);
  assert.equal(fakeJazz.impersonatedBrand, 'JazzCash');
  assert.ok(fakeJazz.riskScore >= 60);

  const officialJazz = analyzeUrl('https://www.jazzcash.com.pk/personal');
  assert.equal(officialJazz.isTrustedOfficial, true);
  assert.equal(officialJazz.riskScore, 0);
});

test('detects viral misinformation forward trap', () => {
  const result = analyzeContent({
    text: 'URGENT: Kal se tamam SIMs aur internet band ho raha hai. Is message ko 10 logon ko forward karein foran.',
  });

  assert.ok(result.riskScore >= 50);
  assert.notEqual(result.verdict, 'SAFE');
  assert.equal(result.categoryKey, 'viral_misinformation');
});

test('marks legitimate campus / DSN hackathon notice as SAFE', () => {
  const result = analyzeContent({
    text: 'Reminder: Tech Tarka hackathon check-in starts at 9:00 AM at CEGA NASTP Lahore. Bring your laptop and student ID card. Official info at https://hec.gov.pk',
  });

  assert.equal(result.verdict, 'SAFE');
  assert.ok(result.riskScore < 30, `Expected low risk score, got ${result.riskScore}`);
});

test('language detection distinguishes English, Roman Urdu, and Urdu script', () => {
  assert.equal(detectLanguage('Meeting moved to room 302 tomorrow morning.').primary, 'English');
  assert.equal(detectLanguage('Aapka parcel aa gaya hai, abhi Rabta karein warna wapas jayega.').primary, 'Roman Urdu');
  assert.match(detectLanguage('آپ کا اکاؤنٹ تصدیق کے لیے منتخب ہو گیا ہے شکریہ').primary, /Urdu/);
});
