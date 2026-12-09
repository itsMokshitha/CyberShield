export type ModuleId =
  | 'url-scanner'
  | 'password-analyzer'
  | 'phishing-detector'
  | 'threat-dashboard'
  | 'ip-checker'
  | 'website-checker'
  | 'awareness-training'
  | 'email-headers'
  | 'qr-scanner'
  | 'file-inspector'
  | 'inbox-simulator'
  | 'cyber-readiness';

export type RiskLevel = 'safe' | 'low' | 'suspicious' | 'high';

export interface UrlFinding {
  id: string;
  title: string;
  severity: 'info' | 'warning' | 'danger';
  points: number;
  explanation: string;
}

export interface UrlCharacteristics {
  protocol: string;
  hostname: string;
  tld: string;
  subdomainCount: number;
  urlLength: number;
  pathLength: number;
  queryParamCount: number;
  entropy: number;
  usesHttps: boolean;
  isIpHost: boolean;
  hasPunycode: boolean;
  digitRatio: number;
}

export interface UrlScanResult {
  rawUrl: string;
  normalizedUrl: string;
  riskScore: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  summary: string;
  characteristics: UrlCharacteristics;
  findings: UrlFinding[];
  recommendations: string[];
  scannedAt: string;
}

export interface PasswordIssue {
  title: string;
  detail: string;
  severity: 'warning' | 'danger';
}

export interface PasswordAnalysisResult {
  score: number;
  tier: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  entropyBits: number;
  poolSize: number;
  crackTimes: {
    onlineThrottled: string;
    offlineSlowHash: string;
    offlineFastGpu: string;
  };
  criteria: {
    length12: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
    noCommonPattern: boolean;
  };
  detectedPatterns: PasswordIssue[];
  suggestions: string[];
}

export interface MessageMatch {
  start: number;
  end: number;
  text: string;
  category: 'urgency' | 'reward' | 'credential' | 'authority' | 'link' | 'anomaly';
  reason: string;
  points: number;
}

export interface MessageScanResult {
  riskScore: number;
  riskLevel: RiskLevel;
  attackType: string;
  summary: string;
  matches: MessageMatch[];
  extractedUrls: UrlScanResult[];
  categoryCounts: Record<MessageMatch['category'], number>;
  explanations: {
    title: string;
    category: MessageMatch['category'];
    severity: 'warning' | 'danger';
    detail: string;
  }[];
  recommendations: string[];
}

export interface SessionScanEvent {
  id: string;
  module:
    | 'URL Scanner'
    | 'Phishing Detector'
    | 'IP Checker'
    | 'Website Checker'
    | 'Email Forensics'
    | 'QR Scanner'
    | 'File Inspector';
  target: string;
  riskLevel: RiskLevel;
  score: number;
  timestamp: string;
}

export interface IpLookupResponse {
  ip: string;
  version: string;
  isPublic: boolean;
  scope: string;
  rfc: string;
  scopeDescription: string;
  country: string;
  region: string;
  city: string;
  postal: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  isp: string;
  org: string;
  asn: string;
  domain?: string | null;
  isHostingLikely?: boolean;
  reverseDns: string[];
  securityNotes: string[];
  source: string;
}

export interface WebsiteHeaderAuditItem {
  name: string;
  key: string;
  present: boolean;
  value: string | null;
  weight: number;
  explanation: string;
  recommendation: string;
}

export interface WebsiteSecurityResponse {
  inputUrl: string;
  normalizedUrl: string;
  finalUrl: string;
  hostname: string;
  resolvedIps: string[];
  statusCode: number;
  responseTimeMs: number;
  redirects: string[];
  httpsAvailable: boolean;
  tls: {
    available: boolean;
    authorized: boolean;
    protocol: string | null;
    issuer: string | null;
    subject: string | null;
    validFrom: string | null;
    validTo: string | null;
    daysRemaining: number | null;
    error?: string;
  };
  serverHeader: string | null;
  headers: WebsiteHeaderAuditItem[];
  dnsEmailAuth: {
    hasSpf: boolean;
    hasDmarc: boolean;
  };
  score: number;
  grade: string;
  recommendations: string[];
}
