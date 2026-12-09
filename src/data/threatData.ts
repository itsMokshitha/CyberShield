export interface ThreatCategoryStat {
  id: string;
  name: string;
  count: number;
  sharePercent: number;
  trend: string;
  color: string;
}

export interface ThreatReport {
  id: string;
  title: string;
  category: 'Credential Phishing' | 'Smishing (SMS)' | 'Typosquatting' | 'BEC & Impersonation' | 'Malicious Redirects';
  severity: 'Critical' | 'High' | 'Medium';
  detectedDate: string;
  targetSector: string;
  sampleIndicator: string;
  indicatorType: 'url' | 'message';
  summary: string;
  mitigation: string[];
}

export const THREAT_CATEGORIES: ThreatCategoryStat[] = [
  { id: 'credential', name: 'Credential Phishing', count: 4280, sharePercent: 34, trend: '+12% vs last 30d', color: '#DC2626' },
  { id: 'smishing', name: 'SMS & Delivery Smishing', count: 2910, sharePercent: 23, trend: '+19% vs last 30d', color: '#EA580C' },
  { id: 'typosquat', name: 'Typosquatted Brand Domains', count: 2140, sharePercent: 17, trend: '+8% vs last 30d', color: '#D97706' },
  { id: 'bec', name: 'Business Email Compromise', count: 1760, sharePercent: 14, trend: '+5% vs last 30d', color: '#0284C7' },
  { id: 'redirect', name: 'Open Redirect & Shortener Abuse', count: 1510, sharePercent: 12, trend: '-3% vs last 30d', color: '#6366F1' },
];

export const SAMPLE_THREAT_REPORTS: ThreatReport[] = [
  {
    id: 'CS-2026-041',
    title: 'Multi-Stage Cloud Storage Login Harvester Using Typosquatted Subdomains',
    category: 'Credential Phishing',
    severity: 'Critical',
    detectedDate: '2026-12-08',
    targetSector: 'Education & Enterprise',
    sampleIndicator: 'http://login.microsoft-verify-account.security-check.xyz/auth/signin?redirect=https://office.com',
    indicatorType: 'url',
    summary:
      'Campaign distributes shared-document notifications pointing to nested subdomains on disposable .xyz domains, capturing SSO passwords and session cookies.',
    mitigation: [
      'Enforce FIDO2/WebAuthn phishing-resistant MFA on all cloud identities.',
      'Block newly registered high-abuse TLDs (.xyz, .tk, .top) at DNS resolver level where practical.',
      'Train staff to verify the registrable domain right before the first single slash.',
    ],
  },
  {
    id: 'CS-2026-039',
    title: 'Urgent Bank KYC Suspension Smishing Campaign',
    category: 'Smishing (SMS)',
    severity: 'High',
    detectedDate: '2026-12-07',
    targetSector: 'Consumer Banking',
    sampleIndicator: 'URGENT: Your bank account has been suspended due to incomplete KYC! Verify your identity within 24 hours and confirm your OTP at http://bit.ly/bank-kyc-update-24',
    indicatorType: 'message',
    summary:
      'Automated SMS blasts impersonate retail banks claiming immediate account freezes unless customers submit debit card details and OTP codes through shortened links.',
    mitigation: [
      'Never share one-time passwords (OTPs) or click account-verification links inside SMS messages.',
      'Open your bank official mobile app directly to check for genuine compliance notices.',
      'Report sender numbers to your telecom spam registry.',
    ],
  },
  {
    id: 'CS-2026-036',
    title: 'PayPal Lookalike Homograph & Digit-Substitution Domains',
    category: 'Typosquatting',
    severity: 'High',
    detectedDate: '2026-12-05',
    targetSector: 'E-Commerce & Payments',
    sampleIndicator: 'https://paypa1-secure-billing.top/webscr/update-card',
    indicatorType: 'url',
    summary:
      'Threat actors register domains substituting "1" for "l" and pairing them with free TLS certificates to bypass naive padlock trust checks.',
    mitigation: [
      'Remember that the browser HTTPS padlock only indicates encrypted transit, not domain trustworthiness.',
      'Use a password manager — autofill refuses to populate credentials on lookalike domains.',
      'Enable transaction alerts for all linked payment cards.',
    ],
  },
  {
    id: 'CS-2026-033',
    title: 'Executive Urgent Gift Card & Wire Transfer BEC Lure',
    category: 'BEC & Impersonation',
    severity: 'Critical',
    detectedDate: '2026-12-03',
    targetSector: 'Finance & HR Teams',
    sampleIndicator: 'Hi, this is the CEO. I am stepping into a board meeting and need an urgent wire transfer processed immediately. Please keep this confidential and reply once you purchase Apple gift cards for our client event.',
    indicatorType: 'message',
    summary:
      'Attackers spoof executive display names from free webmail addresses, combining urgency and confidentiality to bypass dual-approval finance workflows.',
    mitigation: [
      'Require verbal callback verification on a known internal number for any wire or gift card request.',
      'Deploy SPF, DKIM, and DMARC (p=reject) to stop direct domain spoofing.',
      'Display external-sender warning banners on inbound corporate mail.',
    ],
  },
  {
    id: 'CS-2026-029',
    title: 'Raw IP Address Credential Kit Hosting Fake Package Delivery Form',
    category: 'Malicious Redirects',
    severity: 'Medium',
    detectedDate: '2026-12-01',
    targetSector: 'Logistics & Consumers',
    sampleIndicator: 'http://198.51.100.44:8080/dhl/confirm-delivery-fee/login.php',
    indicatorType: 'url',
    summary:
      'Short-lived cloud VPS nodes host unencrypted HTTP forms requesting small redelivery fees to harvest payment card numbers.',
    mitigation: [
      'Treat any login or payment form served on a raw IP address or custom port as malicious.',
      'Track deliveries exclusively through the carrier official website using your tracking number.',
    ],
  },
];

export const SECURITY_RECOMMENDATIONS = [
  {
    title: 'Verify the Registrable Domain First',
    detail: 'Read domains right-to-left before the first single slash. In "paypal.com.verify-login.xyz", the actual owner is "verify-login.xyz", not PayPal.',
  },
  {
    title: 'Enable Phishing-Resistant MFA',
    detail: 'Passkeys and hardware security keys bind authentication cryptographically to the genuine domain, neutralizing lookalike phishing sites.',
  },
  {
    title: 'Use Unique 14+ Character Passphrases',
    detail: 'Unique passwords per service stop credential-stuffing attacks where one leaked database compromises all your other accounts.',
  },
  {
    title: 'Pause Whenever a Message Demands Urgency',
    detail: 'Artificial deadlines ("within 24 hours", "final warning") are designed to bypass critical thinking. Verify independently via official channels.',
  },
];

export interface QuizQuestion {
  id: number;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  tip: string;
}

export const CYBER_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Social Engineering',
    question: 'What is social engineering in cybersecurity?',
    options: [
      'Building encrypted social networking platforms',
      'Manipulating people into revealing confidential information or taking unsafe actions',
      'Configuring enterprise firewall rules for social media traffic',
      'Automating software deployment pipelines',
    ],
    correctIndex: 1,
    explanation: 'Social engineering exploits human psychology (urgency, fear, authority, or curiosity) rather than software flaws to gain unauthorized access.',
    tip: 'Always verify unexpected requests for credentials or money through a separate, trusted communication channel.',
  },
  {
    id: 2,
    category: 'URL Inspection',
    question: 'Which part of "https://accounts.google.com.security-check.xyz/login" is the actual domain that owns the website?',
    options: [
      'accounts.google.com',
      'google.com',
      'security-check.xyz',
      'login',
    ],
    correctIndex: 2,
    explanation: 'The true registrable domain is always the last two labels immediately before the path slash ("security-check.xyz"). Everything before it is an attacker-controlled subdomain.',
    tip: 'Read URLs right-to-left starting from the first single "/" to spot subdomain spoofing.',
  },
  {
    id: 3,
    category: 'HTTPS & TLS',
    question: 'Does seeing HTTPS and a padlock icon guarantee that a website is legitimate and safe from phishing?',
    options: [
      'Yes — only verified legitimate companies can obtain SSL/TLS certificates',
      'No — HTTPS only encrypts the connection in transit; phishing sites also use free HTTPS certificates',
      'Yes — browsers block all phishing domains on HTTPS automatically',
      'Only if the URL also ends in .com',
    ],
    correctIndex: 1,
    explanation: 'Over 80% of modern phishing sites use HTTPS. Encryption protects data from eavesdroppers on Wi-Fi, but it does not prove the site owner is trustworthy.',
    tip: 'Check both HTTPS encryption AND the exact spelling of the domain name.',
  },
  {
    id: 4,
    category: 'Password Hygiene',
    question: 'Which of the following passwords provides the strongest resistance against offline cracking attacks?',
    options: [
      'P@ssw0rd2026!',
      'Admin#1234',
      'Harbor-velvet-74#-Canyon-prism',
      'Qwerty!9876',
    ],
    correctIndex: 2,
    explanation: 'A multi-word random passphrase with symbols and numbers provides far higher entropy than short passwords with predictable leetspeak or calendar years.',
    tip: 'Aim for 14+ characters using unrelated words and store them in a password manager.',
  },
  {
    id: 5,
    category: 'Smishing',
    question: 'You receive an SMS saying your parcel cannot be delivered and asks you to pay a $1.50 redelivery fee via a shortened link. What should you do?',
    options: [
      'Click the link and enter a debit card to avoid losing the package',
      'Reply "STOP" along with your home address to confirm delivery',
      'Ignore the link and check your tracking number directly on the carrier official website',
      'Forward the SMS to friends to see if it works for them',
    ],
    correctIndex: 2,
    explanation: 'Fake delivery-fee SMS messages (smishing) steal credit card numbers under the guise of a trivial fee.',
    tip: 'Never enter payment card details from an unsolicited SMS link.',
  },
  {
    id: 6,
    category: 'Authentication',
    question: 'Why does Multi-Factor Authentication (MFA) significantly reduce account takeover risk?',
    options: [
      'It hides your username from websites',
      'Even if an attacker steals your password, they still need a second independent verification factor',
      'It automatically encrypts all your emails end-to-end',
      'It eliminates the need to update your browser',
    ],
    correctIndex: 1,
    explanation: 'MFA adds a second layer (authenticator app, hardware key, or passkey) so stolen passwords alone are insufficient to sign in.',
    tip: 'Prefer authenticator apps or passkeys over SMS codes whenever available.',
  },
  {
    id: 7,
    category: 'Typosquatting',
    question: 'What technique is an attacker using when they register "paypa1-support.com" or "rnicrosoft.com"?',
    options: [
      'SQL Injection',
      'Typosquatting / Visual Homoglyph Spoofing',
      'Buffer Overflow',
      'Port Scanning',
    ],
    correctIndex: 1,
    explanation: 'Replacing "l" with "1" or "m" with "rn" tricks the human eye into trusting a fraudulent lookalike domain.',
    tip: 'A password manager compares exact domain strings and will not autofill on lookalike sites.',
  },
  {
    id: 8,
    category: 'Email Security',
    question: 'What is the purpose of DMARC and SPF DNS records on a domain?',
    options: [
      'To speed up image loading on web pages',
      'To help mail servers verify authorized senders and prevent domain email spoofing',
      'To compress email attachments automatically',
      'To assign IPv6 addresses to users',
    ],
    correctIndex: 1,
    explanation: 'SPF lists authorized sending IP addresses, and DMARC tells receiving mail providers how to reject spoofed emails pretending to come from that domain.',
    tip: 'You can inspect any public domain SPF & DMARC status in CyberShield Module 6.',
  },
  {
    id: 9,
    category: 'Web Security Headers',
    question: 'Which HTTP security header helps protect users from Clickjacking attacks by blocking unauthorized iframe embedding?',
    options: [
      'Content-Length',
      'X-Frame-Options (or CSP frame-ancestors)',
      'Accept-Language',
      'Cache-Control',
    ],
    correctIndex: 1,
    explanation: 'X-Frame-Options: DENY/SAMEORIGIN and CSP frame-ancestors stop attackers from overlaying invisible buttons over a legitimate site inside a hidden iframe.',
    tip: 'HSTS, CSP, X-Frame-Options, and X-Content-Type-Options form the core web defense headers.',
  },
  {
    id: 10,
    category: 'Business Email Compromise',
    question: 'An email displaying your manager name asks you to urgently buy $500 in gift cards and keep it confidential. What is the safest response?',
    options: [
      'Buy the gift cards right away to show responsiveness',
      'Reply directly to the email asking if it is really them',
      'Call or message your manager on a verified internal channel to confirm before taking any action',
      'Send half the amount first as a test',
    ],
    correctIndex: 2,
    explanation: 'Replying to the suspicious email still reaches the attacker! Out-of-band verification via a known phone number or internal chat breaks the scam immediately.',
    tip: 'Urgency + secrecy + irreversible payment (gift cards/wire/crypto) is a textbook BEC attack.',
  },
];

export interface PhishChallenge {
  id: string;
  channel: 'Email' | 'SMS' | 'Browser URL';
  sender: string;
  subjectOrHeader: string;
  body: string;
  isPhishing: boolean;
  redFlags: string[];
  takeaway: string;
}

export const PHISH_CHALLENGES: PhishChallenge[] = [
  {
    id: 'ch-1',
    channel: 'Email',
    sender: 'IT Helpdesk <support@university-portal-reset.xyz>',
    subjectOrHeader: 'FINAL NOTICE: Mailbox Quota Exceeded — Immediate Verification Required',
    body: 'Dear Valued User, your campus email will be suspended within 12 hours. Click https://portal.edu.verify-login.xyz/reset to confirm your current password and retain access.',
    isPhishing: true,
    redFlags: [
      'Sender domain uses disposable ".xyz" instead of the real university domain.',
      'Artificial 12-hour suspension deadline designed to create panic.',
      'Subdomain spoofing ("portal.edu") attached to "verify-login.xyz".',
    ],
    takeaway: 'Legitimate IT teams never ask you to verify your existing password on an external domain.',
  },
  {
    id: 'ch-2',
    channel: 'Email',
    sender: 'GitHub <noreply@github.com>',
    subjectOrHeader: '[GitHub] A new SSH key was added to your account',
    body: 'Hi Alex, a new SSH key ("Workstation-Linux") was added to your account on Dec 9, 2026. If you did not perform this action, visit https://github.com/settings/keys directly in your browser to remove it.',
    isPhishing: false,
    redFlags: [
      'Authentic sender domain (@github.com) matches the destination URL (https://github.com/settings/keys).',
      'Uses recipient name rather than generic "Dear Valued User".',
      'No requests for passwords, OTPs, or payment details.',
    ],
    takeaway: 'Legitimate security notifications state facts calmly and point directly to the official domain.',
  },
  {
    id: 'ch-3',
    channel: 'SMS',
    sender: '+1 (555) 019-4821',
    subjectOrHeader: 'SMS Alert — Bank Fraud Desk',
    body: 'ALERT: Unauthorized $849.00 charge on your card! Reply with the 6-digit OTP just sent to your phone or tap http://198.51.100.22/cancel-tx to block immediately.',
    isPhishing: true,
    redFlags: [
      'Asks you to share a 6-digit OTP code (which actually authorizes a fraudster takeover!).',
      'Uses a raw unencrypted HTTP IP address link instead of the bank domain.',
      'High-fear large unauthorized charge tactic.',
    ],
    takeaway: 'Never read or forward an OTP to anyone — OTPs are strictly for logins YOU initiate.',
  },
  {
    id: 'ch-4',
    channel: 'Browser URL',
    sender: 'Link shared in study group chat',
    subjectOrHeader: 'https://paypal.com@secure-account-check.top/login',
    body: 'Destination link labeled "View Scholarship Stipend Receipt".',
    isPhishing: true,
    redFlags: [
      'Uses the "@" credential trick: browsers ignore "paypal.com@" and actually connect to "secure-account-check.top".',
      'Uses high-abuse ".top" TLD.',
    ],
    takeaway: 'Always watch for "@" inside URLs — everything before "@" is ignored as a username.',
  },
  {
    id: 'ch-5',
    channel: 'Browser URL',
    sender: 'Bookmark / Official Documentation',
    subjectOrHeader: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy',
    body: 'Reference link to MDN documentation on Content Security Policy headers.',
    isPhishing: false,
    redFlags: [
      'Clean HTTPS URL on the authentic "mozilla.org" domain with standard "developer" subdomain.',
      'Readable documentation path with zero obfuscation, redirects, or credential prompts.',
    ],
    takeaway: 'Verify the registrable domain ("mozilla.org") and HTTPS scheme to confirm authentic documentation links.',
  },
];
