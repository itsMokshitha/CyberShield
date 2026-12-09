import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Moon,
  Search,
  Shield,
  Sun,
} from 'lucide-react';
import type { ModuleId } from '../types/security';

interface WebsiteHomeViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenModule: (moduleId: ModuleId) => void;
  onQuickScanUrl: (url: string) => void;
  totalScansCount: number;
  isSignedIn: boolean;
}

const HERO_IMG = '/src/assets/images/cybershield_hero_desk_1796813674456.jpg';
const PRISM_IMG = '/src/assets/images/cybershield_url_analysis_1796813674332.jpg';
const TRAINING_IMG = '/src/assets/images/cybershield_training_lab_1796813677118.jpg';

const CORE_MODULES: Array<{
  num: string;
  id: ModuleId;
  title: string;
  meta: string;
  description: string;
  span: string;
}> = [
  {
    num: '02',
    id: 'password-analyzer',
    title: 'Password Security & Breach Check',
    meta: 'Local Entropy · k-Anonymity HIBP',
    description:
      'Measure cracking times, flag keyboard patterns, generate passphrases, and privately verify public breach exposure using only a 5-character SHA-1 prefix.',
    span: 'lg:col-span-5',
  },
  {
    num: '03',
    id: 'phishing-detector',
    title: 'Phishing Message Detector',
    meta: 'Email & SMS · Highlighted Clues',
    description:
      'Paste suspicious emails or texts to highlight urgency traps, fake prize lures, credential requests, and embedded links with plain explanations.',
    span: 'lg:col-span-4',
  },
  {
    num: '04',
    id: 'qr-scanner',
    title: 'QR Code Quishing Scanner',
    meta: 'Live Camera · Photo Upload',
    description:
      'Decode QR codes locally with your camera or uploaded screenshots before opening hidden URLs, rogue Wi-Fi joins, or payment triggers.',
    span: 'lg:col-span-4',
  },
  {
    num: '05',
    id: 'file-inspector',
    title: 'File Hash & Hygiene Inspector',
    meta: 'SHA-256 · Magic Bytes · Zero Upload',
    description:
      'Inspect raw binary headers and compute cryptographic checksums strictly in browser memory to catch disguised executables and double extensions.',
    span: 'lg:col-span-4',
  },
];

const INTEL_AND_TRAINING: Array<{
  num: string;
  id: ModuleId;
  category: string;
  title: string;
  summary: string;
}> = [
  {
    num: '06',
    id: 'website-checker',
    category: 'Live Audit',
    title: 'Website Security Checker',
    summary: 'Inspect HTTPS certificates, HSTS, CSP, clickjacking headers, and DNS SPF/DMARC posture.',
  },
  {
    num: '07',
    id: 'threat-dashboard',
    category: 'Intelligence',
    title: 'Threat Intelligence Dashboard',
    summary: 'Explore attack vector distributions, sample threat advisories, and your synced scan activity.',
  },
  {
    num: '08',
    id: 'ip-checker',
    category: 'Network',
    title: 'IP Information Checker',
    summary: 'Look up public IPv4/IPv6 geolocation, ASN routing, reverse DNS, and RFC network scope.',
  },
  {
    num: '09',
    id: 'email-headers',
    category: 'Forensics',
    title: 'Email Header Forensics',
    summary: 'Parse raw SMTP headers for SPF, DKIM, DMARC verdicts, Reply-To mismatches, and relay hops.',
  },
  {
    num: '10',
    id: 'awareness-training',
    category: 'Training',
    title: 'Cyber Awareness Training',
    summary: 'Test your instincts with a 10-question security quiz and 5 Spot-the-Phish challenges.',
  },
  {
    num: '11',
    id: 'inbox-simulator',
    category: 'Simulation',
    title: 'Phishing Inbox Simulator',
    summary: 'Triage realistic emails with safe link hover previews and header inspection.',
  },
  {
    num: '12',
    id: 'cyber-readiness',
    category: 'Personal Audit',
    title: 'Personal Cyber Readiness Scorecard',
    summary: 'Score 12 weighted hygiene controls across accounts, devices, browsing, and backups.',
  },
];

export function WebsiteHomeView({
  isDark,
  onToggleTheme,
  onOpenModule,
  onQuickScanUrl,
  totalScansCount,
  isSignedIn,
}: WebsiteHomeViewProps) {
  const [quickUrl, setQuickUrl] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [prismImgError, setPrismImgError] = useState(false);
  const [trainingImgError, setTrainingImgError] = useState(false);

  const handleHeroScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = quickUrl.trim();
    if (target) {
      onQuickScanUrl(target);
    } else {
      onOpenModule('url-scanner');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display font-bold text-base tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </span>
            CyberShield AI
          </a>

          {/* Zone 2: 4 Single-Line Text Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-400"
            aria-label="Website Sections"
          >
            <a
              href="#scanners"
              className="hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scanners
            </a>
            <a
              href="#intelligence"
              className="hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Intelligence
            </a>
            <a
              href="#training"
              className="hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Training
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <button
            type="button"
            onClick={() => onOpenModule('url-scanner')}
            className="h-10 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Security Suite
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Editorial Hero + Live Instant URL Scan Bar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Copy & Interactive Instant Scanner */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                <span>Phishing Detection</span>
                <span aria-hidden="true">·</span>
                <span>Local Privacy</span>
                <span aria-hidden="true">·</span>
                <span>12 Interactive Tools</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Inspect suspicious links, emails, and files before you trust them.
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                CyberShield AI analyzes URLs, phishing messages, QR codes, passwords, email headers,
                and website security headers—and explains the exact reason behind every risk score.
              </p>

              {/* Working Quick URL Scanner Form */}
              <form
                onSubmit={handleHeroScanSubmit}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={quickUrl}
                      onChange={(e) => setQuickUrl(e.target.value)}
                      placeholder="Paste any website URL to scan (e.g., http://paypa1-verify.xyz)"
                      aria-label="Website URL to scan"
                      className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    Scan URL Now
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>Try sample:</span>
                    <button
                      type="button"
                      onClick={() =>
                        onQuickScanUrl(
                          'http://paypa1-secure-verify.account-update.xyz/webscr/login?redirect=https://paypal.com'
                        )
                      }
                      className="text-sky-700 dark:text-sky-400 hover:underline font-medium cursor-pointer"
                    >
                      Typosquatted PayPal
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        onQuickScanUrl('https://accounts.google.com@secure-login-portal.top/auth')
                      }
                      className="text-sky-700 dark:text-sky-400 hover:underline font-medium cursor-pointer"
                    >
                      Embedded @ Spoof
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenModule('cyber-readiness')}
                    className="font-medium text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    Take Readiness Audit
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>

            {/* Hero Editorial Visual */}
            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 relative">
                {!heroImgError ? (
                  <img
                    src={HERO_IMG}
                    alt="Cybersecurity analyst inspecting network connections at a minimalist studio desk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 flex flex-col items-center justify-center p-8 text-center gap-3">
                    <Shield className="w-10 h-10 text-sky-400" />
                    <p className="text-sm font-semibold text-slate-100">CyberShield AI Platform</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5">
                  <p className="text-xs font-medium text-slate-200">
                    Explainable Threat Analysis · URL, Message, QR, Binary, Header &amp; Live TLS Audits
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Proof Strip Below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="py-2 space-y-1">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                12 Modules
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Complete threat scanners, live passive audits, and interactive labs in one web suite.
              </p>
            </div>
            <div className="py-2 space-y-1">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                0 Bytes Sent
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Passwords and inspected binary files stay strictly inside your browser memory.
              </p>
            </div>
            <div className="py-2 space-y-1">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                5-Char Hash
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Private k-Anonymity breach lookups verify password exposure without revealing secrets.
              </p>
            </div>
            <div className="py-2 space-y-1">
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {isSignedIn ? `${totalScansCount} Synced` : 'Cloud Ready'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Optional Google Sign-In backs up scan logs, quiz scores, and readiness checklists.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Core Scanners Asymmetric Bento Showcase */}
        <section
          id="scanners"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                  Core Detection Modules
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                  Five local and real-time scanners built to expose hidden traps.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule('url-scanner')}
                className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap self-start md:self-auto cursor-pointer"
              >
                Explore full suite
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Marquee Card 01: Intelligent URL Scanner */}
              <button
                type="button"
                onClick={() => onOpenModule('url-scanner')}
                className="lg:col-span-7 text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500 dark:hover:border-sky-500 transition-colors overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer group"
              >
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 mr-1.5">
                        01.
                      </span>
                      Lexical Entropy · Typosquatting · Exportable Report
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      Intelligent URL Scanner
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Extracts domain depth, HTTPS status, homograph impersonation, IP hostnames,
                      and suspicious redirects to generate a scored report explaining every risk factor.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
                    Launch URL Scanner
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="sm:col-span-5 min-h-[200px] bg-slate-950 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 overflow-hidden">
                  {!prismImgError ? (
                    <img
                      src={PRISM_IMG}
                      alt="Precision frosted glass prism analyzing structured network pathways"
                      referrerPolicy="no-referrer"
                      onError={() => setPrismImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center p-6">
                      <Shield className="w-8 h-8 text-sky-500" />
                    </div>
                  )}
                </div>
              </button>

              {/* Remaining 4 Core Cards */}
              {CORE_MODULES.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onOpenModule(mod.id)}
                  className={`${mod.span} text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500 dark:hover:border-sky-500 transition-colors p-6 flex flex-col justify-between gap-5 cursor-pointer group`}
                >
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 mr-1.5">
                        {mod.num}.
                      </span>
                      {mod.meta}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
                    Open Module
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Intelligence, Network Forensics & Interactive Training */}
        <section
          id="intelligence"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20"
        >
          <div id="training" className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Sticky Story + Visual */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                    Intelligence, Forensics &amp; Hands-On Training
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                    Verify live infrastructure and sharpen your instincts.
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Go beyond static checklists. Audit live TLS certificates and email authentication
                    headers, practice triaging spoofed emails inside a simulated inbox, and measure
                    your personal security posture.
                  </p>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-video">
                  {!trainingImgError ? (
                    <img
                      src={TRAINING_IMG}
                      alt="Researcher reviewing a cybersecurity checklist and analysis tools at a sunlit desk"
                      referrerPolicy="no-referrer"
                      onError={() => setTrainingImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center p-6">
                      <Shield className="w-8 h-8 text-sky-500" />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenModule('inbox-simulator')}
                    className="h-10 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Try Phishing Inbox Simulator
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModule('awareness-training')}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    Take 10-Question Quiz
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Hairline-Divided Interactive Module Index */}
              <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {INTEL_AND_TRAINING.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenModule(item.id)}
                    className="w-full text-left py-4 px-2 hover:bg-slate-100/80 dark:hover:bg-slate-900/70 transition-colors flex items-start justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="font-mono text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-400 mt-1 shrink-0">
                        {item.num}.
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{item.category}</span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0 mt-1 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: How It Works & Privacy Architecture */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                Explainable Security Architecture
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                Every risk verdict shows its reasoning—not a black-box guess.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  01. Extract Signals
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Structural &amp; Protocol Inspection
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Parses URLs, raw SMTP headers, QR pixels, binary file signatures, and passive
                  HTTPS security headers without executing untrusted payloads.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  02. Score Indicators
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Transparent Risk Weighting
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Each indicator—such as lookalike brand domains, failed DMARC checks, or executable
                  magic bytes—adds an explicit point weight toward a 0–100 score.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  03. Explain &amp; Protect
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Actionable Next Steps &amp; Reports
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Review plain-language explanations, download standalone HTML audit reports, and
                  optionally sync your progress across devices with Google Sign-In.
                </p>
              </div>
            </div>

            {/* Final Conversion Band */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  Ready to scan a link or test your phishing defenses?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Open the full 12-module CyberShield AI workspace immediately—no account required.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule('url-scanner')}
                className="h-11 px-6 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Security Suite
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Website Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">CyberShield AI</p>
            <p>
              Intelligent Phishing Detection &amp; Cyber Threat Awareness Platform · Educational &amp;
              Authorized Passive Security Checks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenModule('url-scanner')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              URL Scanner
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('password-analyzer')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Password Check
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('inbox-simulator')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Inbox Simulator
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium cursor-pointer"
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
