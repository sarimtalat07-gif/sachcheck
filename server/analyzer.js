import {
  CATEGORY_GUIDANCE,
  CATEGORY_LABELS,
  OFFICIAL_BRANDS,
  ROMAN_URDU_MARKERS,
  SIGNAL_PATTERNS,
  SUSPICIOUS_TLDS,
  URL_SHORTENERS,
} from './rules.js';

const URDU_SCRIPT_REGEX = /[\u0600-\u06FF]/g;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|pk|gov|org|net|xyz|top|click|tk|ml|ga|cf|gq|buzz|icu|vip|ly|co|me|info)(?:\/[^\s<>"{}|\\^`[\]]*)?/gi;
const PK_MOBILE_REGEX = /(?:\+92|0092|0)?3\d{2}[\s-]?\d{7}\b/g;

export function detectLanguage(text = '') {
  const clean = text.trim();
  if (!clean) {
    return { primary: 'Unknown', urduChars: 0, romanUrduHits: 0 };
  }

  const urduMatches = clean.match(URDU_SCRIPT_REGEX) || [];
  const urduChars = urduMatches.length;
  const tokens = clean.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const romanUrduHits = tokens.filter((t) => ROMAN_URDU_MARKERS.includes(t)).length;

  let primary = 'English';
  if (urduChars > 8 && tokens.length > 5 && romanUrduHits >= 2) {
    primary = 'Mixed (Urdu / Roman Urdu)';
  } else if (urduChars > 8) {
    primary = tokens.length > 6 ? 'Mixed (Urdu / English)' : 'Urdu (اردو)';
  } else if (romanUrduHits >= 2) {
    primary = 'Roman Urdu';
  }

  return { primary, urduChars, romanUrduHits };
}

export function extractUrls(text = '', explicitUrl = '') {
  const found = new Set();
  const combined = `${text} ${explicitUrl}`.trim();
  const matches = combined.match(URL_REGEX) || [];

  for (const raw of matches) {
    const cleaned = raw.replace(/[.,!?;:)'"]+$/, '');
    if (cleaned.length > 3) {
      found.add(cleaned);
    }
  }
  return Array.from(found);
}

function normalizeUrlForParse(rawUrl) {
  if (/^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }
  return `http://${rawUrl}`;
}

function isOfficialDomainForBrand(hostname, brandObj) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return brandObj.officialDomains.some(
    (official) => host === official || host.endsWith(`.${official}`),
  );
}

export function analyzeUrl(rawUrl) {
  const signals = [];
  let score = 0;
  let hostname = '';
  let protocol = '';
  let pathname = '';

  try {
    const parsed = new URL(normalizeUrlForParse(rawUrl));
    hostname = parsed.hostname.toLowerCase();
    protocol = parsed.protocol;
    pathname = parsed.pathname.toLowerCase();
  } catch {
    return {
      url: rawUrl,
      hostname: rawUrl,
      riskScore: 25,
      signals: ['Malformed or obfuscated URL format'],
      impersonatedBrand: null,
      isTrustedOfficial: false,
    };
  }

  const cleanHost = hostname.replace(/^www\./, '');

  // Check if it's an exact official trusted domain
  const matchedOfficialBrand = OFFICIAL_BRANDS.find((b) =>
    isOfficialDomainForBrand(cleanHost, b),
  );
  if (matchedOfficialBrand && (protocol === 'https:' || !/^https?:\/\//i.test(rawUrl))) {
    return {
      url: rawUrl,
      hostname: cleanHost,
      riskScore: 0,
      signals: [`Verified official ${matchedOfficialBrand.brand} domain`],
      impersonatedBrand: null,
      isTrustedOfficial: true,
    };
  }

  // Brand impersonation inside lookalike URL
  let impersonatedBrand = null;
  for (const brandObj of OFFICIAL_BRANDS) {
    const compact = brandObj.brand.toLowerCase().replace(/[^a-z]/g, '');
    const keywordMatch = brandObj.keywords.some((kw) => {
      const asciiKw = kw.replace(/[^a-z]/g, '');
      return asciiKw.length >= 3 && (cleanHost.includes(asciiKw) || pathname.includes(asciiKw));
    });
    if ((compact.length >= 3 && cleanHost.includes(compact)) || keywordMatch) {
      if (!isOfficialDomainForBrand(cleanHost, brandObj)) {
        impersonatedBrand = brandObj.brand;
        score += 45;
        signals.push(
          `Impersonates "${brandObj.brand}" on non-official domain (${cleanHost})`,
        );
        break;
      }
    }
  }

  // Suspicious TLD check
  const badTld = SUSPICIOUS_TLDS.find((tld) => cleanHost.endsWith(tld));
  if (badTld) {
    score += 26;
    signals.push(`Uses high-abuse top-level domain (${badTld})`);
  }

  // URL shortener check
  if (URL_SHORTENERS.some((s) => cleanHost === s || cleanHost.endsWith(`.${s}`))) {
    score += 22;
    signals.push(`Uses URL shortener (${cleanHost}) to hide final destination`);
  }

  // IP address host
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(cleanHost)) {
    score += 38;
    signals.push('Uses raw IP address instead of a legitimate domain name');
  }

  // Punycode homograph attack
  if (cleanHost.includes('xn--')) {
    score += 32;
    signals.push('Contains Punycode (xn--) characters that may disguise lookalike letters');
  }

  // Excessive hyphens or subdomains
  const hyphenCount = (cleanHost.match(/-/g) || []).length;
  const dotCount = (cleanHost.match(/\./g) || []).length;
  if (hyphenCount >= 2 || dotCount >= 3) {
    score += 15;
    signals.push('Excessive hyphens or subdomains typical of disposable phishing sites');
  }

  // Insecure HTTP with sensitive words
  if (
    /^http:\/\//i.test(rawUrl) &&
    /(login|verify|claim|otp|portal|update|account|wallet|bisp|jazz|easy)/i.test(
      `${cleanHost}${pathname}`,
    )
  ) {
    score += 18;
    signals.push('Unencrypted HTTP link requesting account verification or claim');
  }

  return {
    url: rawUrl,
    hostname: cleanHost,
    riskScore: Math.min(score, 85),
    signals,
    impersonatedBrand,
    isTrustedOfficial: false,
  };
}

function buildCategoryCounts(highlights, urlResults) {
  const counts = {};
  for (const h of highlights) {
    if (h.category === 'urgency_pressure') continue;
    counts[h.category] = (counts[h.category] || 0) + h.weight;
  }
  if (urlResults.some((u) => u.riskScore >= 25)) {
    const maxUrlScore = Math.max(...urlResults.map((u) => u.riskScore));
    counts.url_phishing = (counts.url_phishing || 0) + maxUrlScore;
  }
  return counts;
}

export function analyzeContent({ text = '', url = '', sender = '' }) {
  const inputText = String(text || '').trim();
  const explicitUrl = String(url || '').trim();
  const senderStr = String(sender || '').trim();
  const combinedText = [inputText, explicitUrl, senderStr].filter(Boolean).join(' ');

  if (!combinedText) {
    throw new Error('Please provide a message, URL, or sender details to analyze.');
  }

  const language = detectLanguage(inputText || explicitUrl);
  const extractedUrls = extractUrls(inputText, explicitUrl);
  const urlResults = extractedUrls.map(analyzeUrl);

  const highlights = [];
  let textScore = 0;

  for (const rule of SIGNAL_PATTERNS) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    const matches = combinedText.match(regex);
    if (matches && matches.length > 0) {
      const uniqueMatches = Array.from(new Set(matches.map((m) => m.trim()))).slice(0, 3);
      textScore += rule.weight;
      for (const phrase of uniqueMatches) {
        highlights.push({
          phrase,
          category: rule.category,
          severity: rule.severity,
          weight: rule.weight,
          reason: rule.reason,
        });
      }
    }
  }

  // Brand + personal 03XX mobile number mismatch check
  const lowerCombined = combinedText.toLowerCase();
  const pkMobiles = combinedText.match(PK_MOBILE_REGEX) || [];
  const mentionedBrand = OFFICIAL_BRANDS.find((b) =>
    b.keywords.some((kw) => lowerCombined.includes(kw.toLowerCase())),
  );

  if (mentionedBrand && pkMobiles.length > 0 && mentionedBrand.officialShortcodes.length > 0) {
    textScore += 28;
    highlights.push({
      phrase: pkMobiles[0],
      category: 'mobile_wallet_fraud',
      severity: 'high',
      weight: 28,
      reason: `Mentions ${mentionedBrand.brand} alongside a personal mobile number (${pkMobiles[0]}) instead of official shortcode ${mentionedBrand.officialShortcodes.join(' / ')}.`,
    });
  }

  // URL risk contribution
  let urlScore = 0;
  for (const u of urlResults) {
    if (u.riskScore > urlScore) {
      urlScore = u.riskScore;
    }
    if (u.riskScore >= 20) {
      highlights.push({
        phrase: u.url,
        category: 'url_phishing',
        severity: u.riskScore >= 40 ? 'high' : 'medium',
        weight: u.riskScore,
        reason: u.signals.join('; '),
      });
    }
  }

  // Trusted official domain bonus reduction when no suspicious signals exist
  const hasTrustedOfficialUrl = urlResults.some((u) => u.isTrustedOfficial);
  let rawScore = textScore + urlScore;

  // Compound multiplier if both high-pressure text AND suspicious URL exist
  if (textScore >= 25 && urlScore >= 25) {
    rawScore += 12;
  }

  if (hasTrustedOfficialUrl && urlScore === 0 && textScore <= 25) {
    rawScore = Math.max(0, rawScore - 15);
  }

  const riskScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  let verdict = 'SAFE';
  if (riskScore >= 60) {
    verdict = 'HIGH_RISK_SCAM';
  } else if (riskScore >= 30) {
    verdict = 'SUSPICIOUS';
  }

  const categoryCounts = buildCategoryCounts(highlights, urlResults);
  let primaryCategoryKey = 'safe';
  if (verdict !== 'SAFE') {
    const sorted = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
    primaryCategoryKey = sorted[0]?.[0] || 'urgency_pressure';
  }

  const categoryLabel = CATEGORY_LABELS[primaryCategoryKey] || CATEGORY_LABELS.safe;
  const guidance = CATEGORY_GUIDANCE[primaryCategoryKey] || CATEGORY_GUIDANCE.safe;

  const elderWarningMessage =
    verdict === 'SAFE'
      ? 'SachCheck: Yeh message mehfooz lagta hai, lekin OTP ya password kisi ko na dein.'
      : `⚠️ KHABARDAR (${categoryLabel}): Yeh message/link jhoota ya fraud ho sakta hai (Risk: ${riskScore}/100). Is par click na karein aur OTP/CNIC/paise harzig na bhejein! | خبردار: یہ پیغام فراڈ ہو سکتا ہے، لنک نہ کھولیں اور او ٹی پی نہ بتائیں۔`;

  return {
    riskScore,
    verdict,
    categoryKey: primaryCategoryKey,
    category: categoryLabel,
    language,
    highlights,
    urls: urlResults,
    pkMobiles,
    guidance,
    elderWarningMessage,
    aiEnhanced: false,
    analyzedAt: new Date().toISOString(),
  };
}

export async function analyzeWithOptionalAI({ text = '', url = '', sender = '' }) {
  const baseResult = analyzeContent({ text, url, sender });
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    return baseResult;
  }

  try {
    const prompt = [
      'You are SachCheck, a Pakistani cyber-safety analyst fluent in Urdu, Roman Urdu, and English.',
      'Analyze this message/URL briefly in 2-3 clear sentences (first in English, then 1 sentence in Roman Urdu) explaining whether it is a scam, phishing attempt, or misinformation, and why.',
      `Message: ${text || '(none)'}`,
      `URL: ${url || '(none)'}`,
      `Sender: ${sender || '(none)'}`,
      `Local heuristic score: ${baseResult.riskScore}/100 (${baseResult.category}).`,
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 220, temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(6500),
      },
    );

    if (!response.ok) {
      return baseResult;
    }

    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!aiText) {
      return baseResult;
    }

    return {
      ...baseResult,
      aiEnhanced: true,
      aiSummary: aiText,
    };
  } catch {
    return baseResult;
  }
}
