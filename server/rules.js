export const OFFICIAL_BRANDS = [
  {
    brand: 'JazzCash',
    keywords: ['jazzcash', 'jazz cash', 'جاز کیش'],
    officialDomains: ['jazzcash.com.pk'],
    officialShortcodes: ['4444', '8558'],
  },
  {
    brand: 'Easypaisa',
    keywords: ['easypaisa', 'easy paisa', 'ایزی پیسہ'],
    officialDomains: ['easypaisa.com.pk', 'telenorbank.pk'],
    officialShortcodes: ['3737'],
  },
  {
    brand: 'BISP / Ehsaas',
    keywords: ['bisp', 'ehsaas', 'benazir', 'بے نظیر', 'احساس'],
    officialDomains: ['bisp.gov.pk', 'pass.gov.pk'],
    officialShortcodes: ['8171'],
  },
  {
    brand: 'NADRA',
    keywords: ['nadra', 'نادرا'],
    officialDomains: ['nadra.gov.pk'],
    officialShortcodes: ['7000', '8000', '8400'],
  },
  {
    brand: 'PTA',
    keywords: ['pta', 'dirbs', 'پی ٹی اے'],
    officialDomains: ['pta.gov.pk'],
    officialShortcodes: ['8484'],
  },
  {
    brand: 'SadaPay',
    keywords: ['sadapay', 'sada pay', 'سدا پے'],
    officialDomains: ['sadapay.pk'],
    officialShortcodes: [],
  },
  {
    brand: 'NayaPay',
    keywords: ['nayapay', 'naya pay', 'نیا پے'],
    officialDomains: ['nayapay.com'],
    officialShortcodes: [],
  },
  {
    brand: 'HBL',
    keywords: ['hbl', 'habib bank', 'ایچ بی ایل'],
    officialDomains: ['hbl.com', 'hblibank.com'],
    officialShortcodes: ['4250'],
  },
  {
    brand: 'Meezan Bank',
    keywords: ['meezan', 'میزان بینک'],
    officialDomains: ['meezanbank.com'],
    officialShortcodes: [],
  },
  {
    brand: 'HEC',
    keywords: ['hec', 'higher education commission'],
    officialDomains: ['hec.gov.pk'],
    officialShortcodes: [],
  },
];

export const SUSPICIOUS_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.buzz',
  '.icu',
  '.vip',
  '.win',
  '.loan',
  '.work',
  '.support',
];

export const URL_SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'is.gd',
  'ow.ly',
  'tiny.cc',
];

export const ROMAN_URDU_MARKERS = [
  'aap',
  'aapka',
  'aapki',
  'apna',
  'abhi',
  'band',
  'bhejen',
  'bhejein',
  'bataen',
  'batayein',
  'karein',
  'karain',
  'karo',
  'hogaya',
  'hoga',
  'jaye',
  'jayega',
  'inaam',
  'naam',
  'jeeta',
  'jeete',
  'mubarak',
  'fori',
  'foran',
  'muft',
  'paise',
  'raqam',
  'tasdeeq',
  'madad',
  'imdad',
  'warna',
  'zaroori',
  'khata',
  'mahana',
  'kamayein',
  'baithe',
  'ghar',
  'logon',
  'aakhri',
  'mauqa',
  'rabta',
  'darj',
  'neeche',
  'diye',
  'gaye',
  'nahi',
  'mein',
  'hai',
  'hain',
  'ka',
  'ki',
  'ke',
  'ko',
];

export const SIGNAL_PATTERNS = [
  // Mobile wallet & banking OTP / PIN theft
  {
    id: 'otp_pin_request',
    category: 'mobile_wallet_fraud',
    weight: 34,
    severity: 'high',
    pattern:
      /\b(otp|m-?pin|mpin|pin\s*code|cvv|verification\s*code|secret\s*code|tasdeeqi?\s*code|4[\s-]*digit\s*code)\b|او\s*ٹی\s*پی|پن\s*کوڈ|خفیہ\s*کوڈ/gi,
    reason: 'Asks for an OTP, MPIN, PIN, or secret verification code — real banks & wallets never ask for this.',
  },
  {
    id: 'account_block_threat',
    category: 'mobile_wallet_fraud',
    weight: 28,
    severity: 'high',
    pattern:
      /\b(account\s*(will\s*be\s*)?(block(ed)?|suspend(ed)?|band|close|freeze|deactivat(e|ed))|aapka\s*account\s*band|account\s*band\s*ho\s*jay?e?\s*ga|biometric\s*update|kyc\s*update|tasdeeq\s*karein)\b|اکاؤنٹ\s*(بند|بلاک)|تصدیق\s*کریں/gi,
    reason: 'Threatens account suspension/blocking to trigger panic and force immediate action.',
  },
  {
    id: 'cnic_or_card_request',
    category: 'mobile_wallet_fraud',
    weight: 22,
    severity: 'medium',
    pattern:
      /\b(cnic\s*(number|pic|photo)?|shanakhti\s*card|atm\s*card|debit\s*card\s*number)\b|شناختی\s*کارڈ|اے\s*ٹی\s*ایم\s*کارڈ/gi,
    reason: 'Requests sensitive CNIC or bank card details over message.',
  },

  // Fake government aid, BISP, & lottery/prize scams
  {
    id: 'prize_lottery_claim',
    category: 'govt_prize_scam',
    weight: 30,
    severity: 'high',
    pattern:
      /\b(mubarak\s*ho|congratulations|inaam|lottery|lucky\s*draw|jeeto\s*pakistan|aap\s*(ne\s*)?jeeta|winner|cash\s*prize|25,?000|50,?000|75,?000|1\s*lakh|imdad\s*manzoor)\b|مبارک\s*ہو|انعام|جیتا|امداد\s*منظور/gi,
    reason: 'Promises an unsolicited cash prize, lottery, or instant relief payout.',
  },
  {
    id: 'govt_impersonation',
    category: 'govt_prize_scam',
    weight: 24,
    severity: 'high',
    pattern:
      /\b(bisp|ehsaas\s*program|benazir\s*income|8171\s*portal|pm\s*relief|ramzan\s*package|free\s*solar|muft\s*laptop|pta\s*tax\s*free)\b|بے\s*نظیر\s*انکم|احساس\s*پروگرام|مفت\s*سولر|رمضان\s*پیکج/gi,
    reason: 'References popular government aid or subsidy programs commonly spoofed in Pakistani SMS/WhatsApp scams.',
  },

  // Fake jobs, scholarships, and advance-fee scams
  {
    id: 'advance_fee_job',
    category: 'job_scholarship_fraud',
    weight: 28,
    severity: 'high',
    pattern:
      /\b(registration\s*fee|processing\s*fee|security\s*fee|advance\s*payment|fees\s*jama|jaz+cash\s*par\s*bhej|easypaisa\s*par\s*bhej|ghar\s*baithe\s*kamayein|mahana\s*\d+|daily\s*earn(ing)?|part\s*time\s*whatsapp\s*job)\b|رجسٹریشن\s*فیس|گھر\s*بیٹھے\s*کمائیں|ایڈوانس\s*فیس/gi,
    reason: 'Demands an upfront registration/processing fee or promises unrealistic work-from-home income.',
  },
  {
    id: 'fake_scholarship_visa',
    category: 'job_scholarship_fraud',
    weight: 22,
    severity: 'medium',
    pattern:
      /\b(guaranteed\s*visa|100%\s*free\s*scholarship|direct\s*work\s*permit|no\s*ielts\s*visa|urgent\s*hiring\s*dubai|saudi\s*visa\s*agent)\b/gi,
    reason: 'Uses guaranteed visa/scholarship claims typical of recruitment fraud.',
  },

  // Viral misinformation & panic forward traps
  {
    id: 'forward_chain_trap',
    category: 'viral_misinformation',
    weight: 24,
    severity: 'medium',
    pattern:
      /\b(forward\s*(this|to)\s*\d+|10\s*logon\s*ko\s*(forward|share|bhej)|sab\s*ko\s*bhejein|fori\s*share\s*karein|ziyada\s*se\s*ziyada\s*share|alert\s*forward)\b|آگے\s*شیئر\s*کریں|لوگوں\s*کو\s*بھیجیں|فوری\s*شیئر/gi,
    reason: 'Uses viral chain-forwarding pressure ("share with 10 people") common in misinformation.',
  },
  {
    id: 'panic_hoax_claim',
    category: 'viral_misinformation',
    weight: 26,
    severity: 'medium',
    pattern:
      /\b(kal\s*se\s*(?:tamam|sab|poore|har)?[\w\s]{0,20}\b(internet|sims?|banks?|schools?|petrol|whatsapp)\b[\w\s]{0,15}\b(band|block|close)|breaking\s*alert\s*whatsapp|miracle\s*cure|100%\s*cancer\s*cure|hakim\s*secret|pta\s*blocking\s*all\s*sims)\b|کل\s*سے\s*(?:تمام|سب)?[\u0600-\u06FF\s]{0,20}بند|انٹرنیٹ\s*بند|شرطیہ\s*علاج/gi,
    reason: 'Makes sensational, unverified shutdown or miracle-cure claims without official sources.',
  },

  // Urgency & call-to-action pressure
  {
    id: 'urgency_pressure',
    category: 'urgency_pressure',
    weight: 16,
    severity: 'medium',
    pattern:
      /\b(foran|fori|abhi\s*(click|rabta|call)|within\s*\d+\s*(hours?|minutes?)|24\s*ghante|aakhri\s*mauqa|last\s*chance|urgent\s*action|click\s*(here|below|link)|neeche\s*diye\s*(gaye\s*)?link)\b|فوری|ابھی\s*کلک|آخری\s*موقع|نیچے\s*دیے\s*گئے\s*لنک/gi,
    reason: 'Creates artificial urgency to rush the victim before they verify.',
  },
];

export const CATEGORY_LABELS = {
  mobile_wallet_fraud: 'Mobile Wallet & Banking Fraud',
  govt_prize_scam: 'Fake Govt Subsidy / Prize Scam',
  job_scholarship_fraud: 'Fake Job / Advance-Fee Phishing',
  url_phishing: 'Suspicious / Impersonated Phishing Link',
  viral_misinformation: 'Viral Misinformation / Chain Hoax',
  urgency_pressure: 'High-Urgency Social Engineering',
  safe: 'No Threat Detected',
};

export const CATEGORY_GUIDANCE = {
  mobile_wallet_fraud: {
    en: [
      'Never share your 4-digit MPIN, OTP, or CNIC photo with anyone—even if they claim to be from JazzCash, Easypaisa, or a bank.',
      'Official helplines only call from verified shortcodes (e.g., 4444 for JazzCash, 3737 for Easypaisa), never 03XX personal numbers.',
      'Open your official banking app directly instead of clicking any link in SMS or WhatsApp.',
    ],
    romanUrdu: [
      'Apna OTP, MPIN ya CNIC ki tasveer kisi ko bhi na batayein—chahe call karne wala khud ko JazzCash ya bank ka numainda bataye.',
      'Asli helpline sirf 4444 (JazzCash) ya 3737 (Easypaisa) se aati hai, kisi 03XX number se nahi.',
      'Message mein diye gaye link par click karne ke bajaye apni official app khol kar check karein.',
    ],
    urdu: [
      'اپنا او ٹی پی، پن کوڈ یا شناختی کارڈ کی تصویر کسی کو ہرگز نہ بتائیں۔',
      'اصل بینک یا والٹ ہیلپ لائن کبھی ذاتی 03XX نمبر سے کال کر کے کوڈ نہیں مانگتی۔',
      'میسج میں موجود لنک پر کلک کرنے کے بجائے براہِ راست آفیشل ایپ کھولیں۔',
    ],
  },
  govt_prize_scam: {
    en: [
      'Benazir Income Support (BISP/Ehsaas) updates ONLY come from shortcode 8171 and official .gov.pk portals.',
      'Legitimate government relief or prize schemes never charge a "verification" or "delivery" fee.',
      'Do not enter your CNIC or bank details on unfamiliar .xyz, .top, or shortened links.',
    ],
    romanUrdu: [
      'BISP ya Ehsaas ke asli paigham sirf 8171 aur .gov.pk website par aate hain.',
      'Kisi bhi sarkari imdad ya inaam ke liye koi registration ya tax fees nahi hoti.',
      'Ajnabi links par apna shanakhti card number ya bank account darj na karein.',
    ],
    urdu: [
      'بے نظیر انکم سپورٹ یا احساس پروگرام کے اصل پیغامات صرف 8171 سے آتے ہیں۔',
      'کسی بھی سرکاری امداد یا انعام کے لیے کوئی فیس یا ایڈوانس رقم نہیں مانگی جاتی۔',
      'غیر مصدقہ لنکس پر اپنا شناختی کارڈ نمبر ہرگز درج نہ کریں۔',
    ],
  },
  job_scholarship_fraud: {
    en: [
      'Legitimate employers and universities never ask for registration or processing fees via JazzCash/Easypaisa.',
      'Verify scholarships on official university or hec.gov.pk portals before sharing documents.',
      'Be skeptical of "earn Rs. 5,000 daily from home via WhatsApp" offers.',
    ],
    romanUrdu: [
      'Asli naukri ya scholarship ke liye koi registration fee JazzCash/Easypaisa par nahi maangta.',
      'Kisi bhi scholarship ya job ki tasdeeq pehle official website (jaise hec.gov.pk) par karein.',
      'Ghar baithe rozana hazaron kamane wale WhatsApp paighamat aksar fraud hote hain.',
    ],
    urdu: [
      'اصل ملازمت یا اسکالرشپ کے لیے کوئی بھی رجسٹریشن فیس جاز کیش یا ایزی پیسہ پر نہیں مانگتا۔',
      'دستاویزات بھیجنے سے پہلے متعلقہ ادارے کی آفیشل ویب سائٹ ضرور چیک کریں۔',
    ],
  },
  url_phishing: {
    en: [
      'The link uses a lookalike domain, suspicious TLD, or URL shortener to hide its true destination.',
      'Check the exact spelling before the first "/" (e.g., jazzcash.com.pk vs jazzcash-verify.xyz).',
      'Warn family members not to open or forward this link.',
    ],
    romanUrdu: [
      'Yeh link asli website ki naqal (lookalike) hai ya apna asli pata chhupa raha hai.',
      'Click karne se pehle domain ka spelling ghaur se dekhein—asli bank/govt sites .com.pk ya .gov.pk par hoti hain.',
      'Ghar walon ko bhi is link se khabardar kar dein.',
    ],
    urdu: [
      'یہ لنک جعلی یا مشکوک ویب سائٹ کا معلوم ہوتا ہے، اس پر ہرگز کلک نہ کریں۔',
      'اپنے گھر والوں کو بھی فوری طور پر اس لنک سے خبردار کریں۔',
    ],
  },
  viral_misinformation: {
    en: [
      'Messages urging you to "forward to 10 people" or announcing sudden shutdowns are classic misinformation traps.',
      'Verify breaking claims against official press releases (PTA, Ministry of IT, Dawn/Geo/Express, or official handles) before forwarding.',
    ],
    romanUrdu: [
      'Jo message "10 logon ko forward karein" ya achanak bandish ka dawa kare, woh aksar jhoota hota hai.',
      'Aage share karne se pehle kisi reliable news channel ya official idare se tasdeeq kar lein.',
    ],
    urdu: [
      '"10 لوگوں کو فارورڈ کریں" جیسے پیغامات عموماً جھوٹی افواہیں ہوتے ہیں۔',
      'تصدیق کے بغیر کوئی بھی خبر یا دعویٰ آگے شیئر نہ کریں۔',
    ],
  },
  safe: {
    en: [
      'No obvious scam, phishing link, or urgency trap was found in this message.',
      'Still stay cautious: never share passwords, OTPs, or money if a message feels unexpected.',
    ],
    romanUrdu: [
      'Is message mein koi wazeh fraud ya khatarnak link nazar nahi aaya.',
      'Phir bhi ehtiyat karein aur kisi ajnabi ko apna OTP ya password na dein.',
    ],
    urdu: [
      'اس پیغام میں کوئی واضح فراڈ یا مشکوک لنک نہیں ملا۔',
      'پھر بھی احتیاط برتیں اور کسی کو ذاتی معلومات یا کوڈ نہ دیں۔',
    ],
  },
};
