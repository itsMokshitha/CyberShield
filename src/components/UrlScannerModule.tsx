import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Globe,
  Lock,
  LockOpen,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { analyzeUrl } from '../engines/urlAnalyzer';
import type { SessionScanEvent, UrlScanResult } from '../types/security';
import { downloadSecurityReportHtml } from '../utils/reportExport';
import { RiskGauge } from './RiskGauge';

interface UrlScannerModuleProps {
  initialUrl?: string;
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
  onOpenWebsiteChecker: (url: string) => void;
}

const SAMPLE_URLS = [
  {
    label: 'Typosquatted PayPal Link',
    url: 'http://paypa1-secure-verify.account-update.xyz/webscr/login?redirect=https://paypal.com',
  },
  {
    label: 'IP Address Login Kit',
    url: 'http://198.51.100.44:8080/microsoft/office365/verify-password.php',
  },
  {
    label: 'Embedded "@" Spoof',
    url: 'https://accounts.google.com@secure-login-portal.top/auth',
  },
  {
    label: 'Clean Official Domain',
    url: 'https://developer.mozilla.org/en-US/docs/Web/Security',
  },
];

export function UrlScannerModule({
  initialUrl,
  onScanRecorded,
  onOpenWebsiteChecker,
}: UrlScannerModuleProps) {
  const [inputUrl, setInputUrl] = useState(
    initialUrl || 'http://paypa1-secure-verify.account-update.xyz/webscr/login?redirect=https://paypal.com'
  );
  const [result, setResult] = useState<UrlScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runScan = (target: string, record = true) => {
    setError(null);
    try {
      const scan = analyzeUrl(target);
      setResult(scan);
      if (record) {
        onScanRecorded({
          module: 'URL Scanner',
          target: scan.characteristics.hostname,
          riskLevel: scan.riskLevel,
          score: scan.riskScore,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to scan URL.');
    }
  };

  useEffect(() => {
    if (initialUrl) {
      setInputUrl(initialUrl);
      runScan(initialUrl, true);
    } else if (!result) {
      runScan(inputUrl, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) {
      setError('Enter a website URL to inspect.');
      return;
    }
    runScan(inputUrl, true);
  };

  const handleExport = () => {
    if (!result) return;
    downloadSecurityReportHtml({
      moduleName: 'Intelligent URL Scanner',
      target: result.rawUrl,
      verdict: result.verdictLabel,
      scoreLabel: `Risk ${result.riskScore}/100`,
      summary: result.summary,
      sections: [
        {
          heading: 'Extracted URL Telemetry',
          items: [
            { label: 'Normalized URL', value: result.normalizedUrl },
            { label: 'Protocol / HTTPS', value: `${result.characteristics.protocol} (${result.characteristics.usesHttps ? 'Encrypted' : 'Unencrypted'})`, status: result.characteristics.usesHttps ? 'safe' : 'warning' },
            { label: 'Hostname & TLD', value: `${result.characteristics.hostname} (${result.characteristics.tld})` },
            { label: 'Lexical Entropy', value: `${result.characteristics.entropy} bits/char` },
            { label: 'Subdomain Depth / Length', value: `${result.characteristics.subdomainCount} subdomains · ${result.characteristics.urlLength} chars` },
          ],
        },
        {
          heading: 'Security Findings',
          items: result.findings.map((f) => ({
            label: `${f.title} (${f.points > 0 ? `+${f.points} pts` : '0 pts'})`,
            value: f.explanation,
            status: f.severity === 'danger' ? 'danger' : f.severity === 'warning' ? 'warning' : 'safe',
          })),
        },
      ],
      recommendations: result.recommendations,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 1 · Core Feature
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Intelligent URL Scanner
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Extracts lexical characteristics, evaluates HTTPS and domain structure, detects brand
            impersonation and suspicious URL patterns, and explains every risk factor behind the score.
          </p>
        </div>
        {result && (
          <button
            type="button"
            onClick={handleExport}
            className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        )}
      </div>

      {/* Scanner Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <label
          htmlFor="url-scanner-input"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          Website URL to Inspect
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="url-scanner-input"
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="https://example.com/login"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="h-11 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Scan URL
            </button>
            <button
              type="button"
              onClick={() => {
                setInputUrl('');
                setResult(null);
                setError(null);
              }}
              className="h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Clear URL input"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
          </div>
        </div>

        {/* Sample URL quick tests */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Test examples:</span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setInputUrl(sample.url);
                runScan(sample.url, true);
              }}
              className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg p-3"
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Results Area */}
      {!result ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Ready to analyze a URL
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Paste any link or pick one of the test examples above to inspect its domain structure,
            lexical entropy, HTTPS status, and phishing indicators.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Risk Summary Row */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={result.riskScore}
                  label={
                    result.riskLevel === 'high'
                      ? 'High Risk'
                      : result.riskLevel === 'suspicious'
                        ? 'Suspicious'
                        : result.riskLevel === 'low'
                          ? 'Caution'
                          : 'Low Risk'
                  }
                  riskLevel={result.riskLevel}
                />
              </div>

              <div className="lg:col-span-9 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {result.riskLevel === 'safe' ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : result.riskLevel === 'high' ? (
                      <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                      {result.verdictLabel}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenWebsiteChecker(result.normalizedUrl)}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Run Live Header &amp; TLS Check
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.summary}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono break-all">
                  <span className="inline-flex items-center gap-1 font-sans font-medium text-slate-700 dark:text-slate-300">
                    {result.characteristics.usesHttps ? (
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <LockOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    )}
                    {result.characteristics.protocol}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Host: {result.characteristics.hostname}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Length: {result.characteristics.urlLength} chars</span>
                </div>
              </div>
            </div>
          </div>

          {/* Telemetry Characteristics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Lexical Entropy</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {result.characteristics.entropy} <span className="text-xs font-normal text-slate-500">bits</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Subdomain Depth</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {result.characteristics.subdomainCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Top-Level Domain</p>
              <p className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-slate-50">
                {result.characteristics.tld}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Digit Ratio / Params</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {result.characteristics.digitRatio}%{' '}
                <span className="text-xs font-normal text-slate-500">
                  / {result.characteristics.queryParamCount}q
                </span>
              </p>
            </div>
          </div>

          {/* Two-Column Breakdown: Findings & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Security Report &amp; Score Breakdown
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {result.findings.length} {result.findings.length === 1 ? 'factor' : 'factors'} evaluated
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.findings.map((finding) => (
                  <div key={finding.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {finding.severity === 'danger' ? (
                          <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                        ) : finding.severity === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {finding.title}
                        </p>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
                        {finding.explanation}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                        finding.points >= 25
                          ? 'text-red-600 dark:text-red-400'
                          : finding.points > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {finding.points > 0 ? `+${finding.points} pts` : '0 pts'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recommended Actions
              </h3>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
