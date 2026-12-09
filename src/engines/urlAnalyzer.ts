import type { RiskLevel, UrlFinding, UrlScanResult } from '../types/security';

const SUSPICIOUS_TLDS = new Set([
  'tk', 'ml', 'ga', 'cf', 'gq', 'xyz', 'top', 'work', 'click', 'link',
  'zip', 'mov', 'buzz', 'rest', 'cam', 'icu', 'monster', 'ru', 'cn',
  'pw', 'cc', 'surf', 'cfd', 'sbs', 'quest', 'loan', 'download',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rebrand.ly', 'shorturl.at', 'rb.gy', 'tiny.cc', 'bl.ink',
]);

const PROTECTED_BRANDS: Record<string, string[]> = {
  paypal: ['paypal.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com', 'outlook.com'],
  google: ['google.com', 'gmail.com', 'accounts.google.com', 'youtube.com'],
  apple: ['apple.com', 'icloud.com'],
  amazon: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'aws.amazon.com'],
  netflix: ['netflix.com'],
  facebook: ['facebook.com', 'meta.com'],
  instagram: ['instagram.com'],
  whatsapp: ['whatsapp.com'],
  linkedin: ['linkedin.com'],
  github: ['github.com'],
  chase: ['chase.com'],
  bankofamerica: ['bankofamerica.com'],
  wellsfargo: ['wellsfargo.com'],
  hdfcbank: ['hdfcbank.com'],
  icicibank: ['icicibank.com'],
  sbi: ['onlinesbi.sbi', 'sbi.co.in'],
  dhl: ['dhl.com'],
  fedex: ['fedex.com'],
  usps: ['usps.com'],
  dropbox: ['dropbox.com'],
  adobe: ['adobe.com'],
  stripe: ['stripe.com'],
  coinbase: ['coinbase.com'],
  binance: ['binance.com'],
};

const PHISHING_KEYWORDS = [
  'login', 'signin', 'sign-in', 'verify', 'verification', 'account', 'update',
  'secure', 'security', 'banking', 'confirm', 'suspend', 'suspended', 'unlock',
  'wallet', 'billing', 'invoice', 'password', 'credential', 'webscr', 'auth',
  'recover', 'recovery', 'alert', 'urgent', 'reward', 'claim', 'gift', 'kyc',
];

const DANGEROUS_EXTENSIONS = ['.exe', '.scr', '.bat', '.cmd', '.msi', '.apk', '.js', '.vbs', '.ps1', '.zip', '.iso'];

function calculateShannonEntropy(str: string): number {
  if (!str.length) return 0;
  const freq = new Map<string, number>();
  for (const ch of str) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  let entropy = 0;
  for (const count of freq.values()) {
    const p = count / str.length;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(2));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeHomoglyphs(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/4/g, 'a')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function isIpv4OrIpv6Host(hostname: string): boolean {
  const clean = hostname.replace(/^\[|\]$/g, '');
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(clean)) return true;
  if (/^[0-9a-f:]+$/i.test(clean) && clean.includes(':')) return true;
  if (/^0x[0-9a-f]+$/i.test(clean) || /^\d{8,10}$/.test(clean)) return true;
  return false;
}

export function analyzeUrl(rawInput: string): UrlScanResult {
  const trimmed = rawInput.trim();
  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Could not parse URL. Please enter a valid website address such as https://example.com.');
  }

  const hostname = parsed.hostname.toLowerCase();
  const hostParts = hostname.split('.').filter(Boolean);
  const tld = hostParts.length > 1 ? hostParts[hostParts.length - 1] : '';
  const registrableDomain = hostParts.length >= 2 ? `${hostParts[hostParts.length - 2]}.${tld}` : hostname;
  const sld = hostParts.length >= 2 ? hostParts[hostParts.length - 2] : hostname;
  const subdomainCount = Math.max(0, hostParts.length - 2);
  const usesHttps = parsed.protocol === 'https:';
  const isIpHost = isIpv4OrIpv6Host(hostname);
  const hasPunycode = hostname.includes('xn--');
  const fullPathAndQuery = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  const entropy = calculateShannonEntropy(hostname + parsed.pathname);
  const digitCount = (trimmed.match(/\d/g) || []).length;
  const digitRatio = Number(((digitCount / Math.max(1, trimmed.length)) * 100).toFixed(1));
  const queryParamCount = Array.from(parsed.searchParams.keys()).length;

  const findings: UrlFinding[] = [];
  let score = 0;

  const addFinding = (finding: UrlFinding) => {
    findings.push(finding);
    score += finding.points;
  };

  // 1. Protocol & HTTPS verification
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    addFinding({
      id: 'unsafe-scheme',
      title: `Unusual URL scheme (${parsed.protocol})`,
      severity: 'danger',
      points: 45,
      explanation: 'Non-web schemes like javascript:, data:, or file: are frequently abused to execute malicious scripts or bypass filters.',
    });
  } else if (!usesHttps) {
    addFinding({
      id: 'no-https',
      title: 'Unencrypted HTTP connection',
      severity: 'warning',
      points: 18,
      explanation: 'This URL uses plain HTTP instead of HTTPS. Any passwords or form data submitted over HTTP can be intercepted in transit.',
    });
  } else {
    addFinding({
      id: 'https-present',
      title: 'HTTPS encryption scheme detected',
      severity: 'info',
      points: 0,
      explanation: 'The URL specifies HTTPS, encrypting traffic in transit. Note that attackers also use HTTPS on phishing domains, so always verify the domain name itself.',
    });
  }

  // 2. Embedded @ symbol / credential trick
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    addFinding({
      id: 'at-symbol',
      title: 'Embedded "@" credential trick detected',
      severity: 'danger',
      points: 35,
      explanation: 'Browsers ignore everything before the "@" symbol and connect to the host after it. Phishers abuse this to disguise the true destination domain.',
    });
  }

  // 3. Raw IP address host
  if (isIpHost) {
    addFinding({
      id: 'ip-host',
      title: 'Direct IP address used instead of domain name',
      severity: 'danger',
      points: 32,
      explanation: 'Legitimate consumer websites almost never ask users to sign in via a raw IP address. Attackers use raw IPs to evade domain reputation lists.',
    });
  }

  // 4. Punycode / IDN Homograph attack
  if (hasPunycode) {
    addFinding({
      id: 'punycode',
      title: 'Internationalized Punycode (xn--) domain detected',
      severity: 'danger',
      points: 28,
      explanation: 'Punycode domains can visually mimic familiar brands using lookalike Unicode characters (homograph attacks), such as Cyrillic "а" instead of Latin "a".',
    });
  }

  // 5. URL shortener masking
  if (URL_SHORTENERS.has(registrableDomain)) {
    addFinding({
      id: 'shortener',
      title: `URL shortener hides true destination (${registrableDomain})`,
      severity: 'warning',
      points: 20,
      explanation: 'Link shorteners conceal the actual target domain until clicked, making them a common delivery mechanism in SMS and email phishing.',
    });
  }

  // 6. High-abuse / suspicious TLD
  if (tld && SUSPICIOUS_TLDS.has(tld) && !isIpHost) {
    addFinding({
      id: 'suspicious-tld',
      title: `High-risk top-level domain (.${tld})`,
      severity: 'warning',
      points: 18,
      explanation: `The .${tld} TLD is disproportionately used in disposable phishing campaigns due to low registration costs and minimal verification.`,
    });
  }

  // 7. Excessive subdomains
  if (subdomainCount >= 3 && !isIpHost) {
    addFinding({
      id: 'excessive-subdomains',
      title: `Excessive subdomain nesting (${subdomainCount} levels)`,
      severity: 'warning',
      points: 18,
      explanation: 'Attackers stack subdomains like "login.paypal.com.verify-user.xyz" so that mobile users only see the trusted brand name at the start of the address bar.',
    });
  }

  // 8. Brand impersonation & typosquatting
  const normalizedHost = normalizeHomoglyphs(hostname);
  const normalizedSld = normalizeHomoglyphs(sld);
  const normalizedFull = normalizeHomoglyphs(hostname + parsed.pathname);

  let brandFlagged = false;
  for (const [brand, officialDomains] of Object.entries(PROTECTED_BRANDS)) {
    const isOfficial = officialDomains.some(
      (official) => hostname === official || hostname.endsWith(`.${official}`)
    );
    if (isOfficial) continue;

    // Brand name appears in subdomain or path or hyphenated SLD
    if (hostname.includes(brand) || normalizedHost.includes(brand)) {
      addFinding({
        id: `brand-impersonation-${brand}`,
        title: `Possible brand impersonation of "${brand}"`,
        severity: 'danger',
        points: 34,
        explanation: `The domain references "${brand}" but is not an official ${brand} domain (${officialDomains[0]}). This is a primary hallmark of credential phishing.`,
      });
      brandFlagged = true;
      break;
    }

    // Typosquatting check on second-level domain (distance 1-2 for brands >= 5 chars)
    if (brand.length >= 5 && !isIpHost) {
      const dist = levenshtein(normalizedSld, brand);
      if (dist > 0 && dist <= (brand.length >= 7 ? 2 : 1)) {
        addFinding({
          id: `typosquat-${brand}`,
          title: `Lookalike typosquatting domain near "${brand}"`,
          severity: 'danger',
          points: 32,
          explanation: `"${sld}" differs from "${brand}" by only ${dist} character(s). Attackers register slight misspellings to capture mistyped or rushed clicks.`,
        });
        brandFlagged = true;
        break;
      }
    }

    // Brand referenced inside path while hosted on unrelated domain
    if (!brandFlagged && parsed.pathname.toLowerCase().includes(`/${brand}`)) {
      addFinding({
        id: `brand-in-path-${brand}`,
        title: `Brand name "${brand}" found in unrelated host path`,
        severity: 'warning',
        points: 16,
        explanation: `Hosting a "/${brand}" path on "${registrableDomain}" often indicates a compromised server hosting a spoofed login page.`,
      });
      brandFlagged = true;
      break;
    }
  }

  // 9. Phishing action keywords
  const matchedKeywords = PHISHING_KEYWORDS.filter((kw) => normalizedFull.includes(kw));
  if (matchedKeywords.length >= 2) {
    const sample = matchedKeywords.slice(0, 4).join(', ');
    addFinding({
      id: 'phishing-keywords',
      title: `Multiple credential or urgency keywords (${sample})`,
      severity: matchedKeywords.length >= 3 ? 'danger' : 'warning',
      points: matchedKeywords.length >= 3 ? 22 : 14,
      explanation: 'Combining terms like login, verify, update, or suspend inside a URL is a frequent indicator of credential harvesting kits.',
    });
  }

  // 10. Hyphenated deceptive domain
  const hyphenCount = (sld.match(/-/g) || []).length;
  if (hyphenCount >= 2 && !isIpHost) {
    addFinding({
      id: 'excessive-hyphens',
      title: `Multiple hyphens in primary domain (${hyphenCount} hyphens)`,
      severity: 'warning',
      points: 12,
      explanation: 'Phishing domains frequently join trusted words with hyphens (e.g., "secure-account-verify.com") to appear legitimate.',
    });
  }

  // 11. Unusually long URL or high lexical entropy
  if (trimmed.length > 90) {
    addFinding({
      id: 'long-url',
      title: `Unusually long URL (${trimmed.length} characters)`,
      severity: 'warning',
      points: 10,
      explanation: 'Overly long URLs are often used to push deceptive domains out of view or carry base64-encoded tracking/redirect payloads.',
    });
  }

  if (entropy >= 4.25) {
    addFinding({
      id: 'high-entropy',
      title: `High lexical entropy (${entropy} bits/char)`,
      severity: 'warning',
      points: 12,
      explanation: 'Random-looking strings in hostnames or paths commonly point to algorithmically generated phishing links or obfuscated payloads.',
    });
  }

  // 12. Open redirect or nested URL in query parameters
  if (/https?:\/\/|redirect=|next=|url=|goto=/i.test(parsed.search)) {
    addFinding({
      id: 'redirect-param',
      title: 'Potential redirect parameter detected in query string',
      severity: 'warning',
      points: 14,
      explanation: 'Query parameters referencing another URL can be abused in open-redirect attacks to bounce victims from a trusted site to a phishing page.',
    });
  }

  // 13. Risky executable/archive download extension
  const lowerPath = parsed.pathname.toLowerCase();
  const matchedExt = DANGEROUS_EXTENSIONS.find((ext) => lowerPath.endsWith(ext));
  if (matchedExt) {
    addFinding({
      id: 'dangerous-ext',
      title: `Direct downloadable executable or archive (${matchedExt})`,
      severity: 'danger',
      points: 25,
      explanation: `Links ending in ${matchedExt} can trigger malware downloads. Never execute files from unverified links.`,
    });
  }

  // 14. Non-standard port
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    addFinding({
      id: 'non-standard-port',
      title: `Non-standard network port (:${parsed.port})`,
      severity: 'warning',
      points: 14,
      explanation: 'Public consumer websites almost always serve traffic on standard ports 443 (HTTPS) or 80 (HTTP). Custom ports may indicate temporary attacker infrastructure.',
    });
  }

  score = Math.min(100, Math.max(0, score));

  let riskLevel: RiskLevel;
  let verdictLabel: string;
  let summary: string;

  if (score >= 70) {
    riskLevel = 'high';
    verdictLabel = 'High Risk — Likely Phishing';
    summary = 'Multiple high-severity phishing indicators were detected. Do not enter credentials, payment details, or download files from this link.';
  } else if (score >= 45) {
    riskLevel = 'suspicious';
    verdictLabel = 'Suspicious — Exercise Caution';
    summary = 'This URL displays notable structural anomalies commonly seen in deceptive links. Verify the destination independently before proceeding.';
  } else if (score >= 20) {
    riskLevel = 'low';
    verdictLabel = 'Low Risk — Minor Indicators';
    summary = 'A few minor cautionary traits were flagged, though no definitive phishing signature was confirmed. Confirm the domain matches your intended site.';
  } else {
    riskLevel = 'safe';
    verdictLabel = 'Low Risk — No Phishing Patterns Found';
    summary = 'Standard URL structure with no lexical phishing signatures detected. Always remain vigilant before submitting sensitive information.';
  }

  const recommendations: string[] = [];
  if (score >= 45) {
    recommendations.push('Do not click this link or sign in through it. Navigate manually by typing the official website address directly into your browser.');
    recommendations.push('If this URL arrived via email or SMS, report the message as phishing and verify with the sender through an official phone number.');
  }
  if (!usesHttps) {
    recommendations.push('Avoid entering passwords, personal info, or card numbers on any plain HTTP page.');
  }
  if (URL_SHORTENERS.has(registrableDomain)) {
    recommendations.push('Expand shortened links using a preview service before visiting unfamiliar destinations.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Verify the domain spelling in your browser address bar before signing in.');
    recommendations.push('Use a password manager — it will automatically refuse to autofill passwords on lookalike phishing domains.');
  }

  return {
    rawUrl: trimmed,
    normalizedUrl: parsed.toString(),
    riskScore: score,
    riskLevel,
    verdictLabel,
    summary,
    characteristics: {
      protocol: parsed.protocol.replace(':', '').toUpperCase(),
      hostname,
      tld: tld ? `.${tld}` : 'None',
      subdomainCount,
      urlLength: trimmed.length,
      pathLength: fullPathAndQuery.length,
      queryParamCount,
      entropy,
      usesHttps,
      isIpHost,
      hasPunycode,
      digitRatio,
    },
    findings,
    recommendations,
    scannedAt: new Date().toISOString(),
  };
}
