import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Globe,
  Loader2,
  Lock,
  LockOpen,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { SessionScanEvent, WebsiteSecurityResponse } from '../types/security';
import { downloadSecurityReportHtml } from '../utils/reportExport';
import { RiskGauge } from './RiskGauge';

interface WebsiteCheckerModuleProps {
  initialUrl?: string;
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
}

const SAMPLE_WEBSITES = [
  { label: 'github.com', url: 'https://github.com' },
  { label: 'wikipedia.org', url: 'https://wikipedia.org' },
  { label: 'example.com', url: 'https://example.com' },
  { label: 'neverssl.com', url: 'http://neverssl.com' },
];

export function WebsiteCheckerModule({
  initialUrl,
  onScanRecorded,
}: WebsiteCheckerModuleProps) {
  const [urlInput, setUrlInput] = useState(initialUrl || 'https://github.com');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WebsiteSecurityResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCheck = async (target: string, record = true) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/website-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      const json = (await res.json()) as WebsiteSecurityResponse & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Could not inspect website.');
      }
      setData(json);
      if (record) {
        onScanRecorded({
          module: 'Website Checker',
          target: json.hostname,
          riskLevel: json.score >= 75 ? 'safe' : json.score >= 50 ? 'low' : 'suspicious',
          score: json.score,
        });
      }
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Unable to reach website for security inspection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialUrl) {
      setUrlInput(initialUrl);
      runCheck(initialUrl, true);
    } else if (!data) {
      runCheck(urlInput, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  const handleExport = () => {
    if (!data) return;
    downloadSecurityReportHtml({
      moduleName: 'Website Security Checker',
      target: data.finalUrl,
      verdict: `Security Grade ${data.grade} (${data.httpsAvailable ? 'HTTPS Available' : 'HTTPS Unavailable'})`,
      scoreLabel: `Score ${data.score}/100`,
      summary: `Passive HTTP header, TLS certificate, and public DNS inspection for ${data.hostname} (${data.resolvedIps[0]}).`,
      sections: [
        {
          heading: 'Connection & TLS Certificate',
          items: [
            { label: 'HTTP Status & Latency', value: `HTTP ${data.statusCode} · ${data.responseTimeMs} ms` },
            { label: 'TLS Certificate Status', value: data.tls.available ? `${data.tls.authorized ? 'Valid' : 'Untrusted'} (${data.tls.protocol || 'TLS'}) — Issuer: ${data.tls.issuer}` : 'Unavailable', status: data.tls.available && data.tls.authorized ? 'safe' : 'danger' },
            { label: 'DNS Email Auth (SPF / DMARC)', value: `SPF: ${data.dnsEmailAuth.hasSpf ? 'Present' : 'Missing'} · DMARC: ${data.dnsEmailAuth.hasDmarc ? 'Present' : 'Missing'}`, status: data.dnsEmailAuth.hasSpf && data.dnsEmailAuth.hasDmarc ? 'safe' : 'warning' },
          ],
        },
        {
          heading: 'HTTP Security Headers Audit',
          items: data.headers.map((h) => ({
            label: h.name,
            value: h.present ? `Present (${h.value || 'Configured'})` : 'Missing',
            status: h.present ? 'safe' : 'warning',
          })),
        },
      ],
      recommendations: data.recommendations,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 6 · Passive Web Audit
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Website Security Checker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Verifies URL format, live HTTPS &amp; TLS certificate status, HTTP security headers, and
            public DNS email protection records using strictly safe, passive, authorized checks only.
          </p>
        </div>
        {data && (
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

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCheck(urlInput.trim(), true);
        }}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="website-checker-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Public Website URL
          </label>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Passive HTTP header, TLS &amp; public DNS inspection only
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="website-checker-input"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Check Website
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Sample sites:</span>
          {SAMPLE_WEBSITES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setUrlInput(s.url);
                runCheck(s.url, true);
              }}
              className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {s.label}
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

      {loading && !data && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4 animate-pulse">
          <div className="h-6 w-56 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-24 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
          <div className="h-40 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Grade & Connection Overview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={data.score}
                  label={`Security Grade ${data.grade}`}
                  invertColors
                />
              </div>

              <div className="lg:col-span-9 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                    {data.httpsAvailable ? (
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <LockOpen className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                    )}
                    {data.httpsAvailable ? 'HTTPS Available' : 'HTTPS Unavailable'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">HTTP {data.statusCode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{data.responseTimeMs} ms</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{data.resolvedIps[0]}</span>
                </div>

                <h2 className="text-xl font-bold font-mono text-slate-900 dark:text-slate-50 break-all">
                  {data.hostname}
                </h2>

                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
                  Final Destination: {data.finalUrl}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                  <span>
                    TLS Certificate:{' '}
                    <strong
                      className={
                        data.tls.available && data.tls.authorized
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }
                    >
                      {data.tls.available
                        ? data.tls.authorized
                          ? `Valid (${data.tls.protocol || 'TLS'})`
                          : 'Untrusted / Unverified'
                        : 'Not Detected'}
                    </strong>
                  </span>
                  <span>
                    SPF Email Record:{' '}
                    <strong className={data.dnsEmailAuth.hasSpf ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {data.dnsEmailAuth.hasSpf ? 'Present' : 'Missing'}
                    </strong>
                  </span>
                  <span>
                    DMARC Policy:{' '}
                    <strong className={data.dnsEmailAuth.hasDmarc ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {data.dnsEmailAuth.hasDmarc ? 'Present' : 'Missing'}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TLS Certificate & Recommendations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Security Headers Table */}
            <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  HTTP Security Headers Audit
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {data.headers.filter((h) => h.present).length} / {data.headers.length} configured
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.headers.map((header) => (
                  <div key={header.key} className="p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {header.present ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        )}
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {header.name}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          header.present
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {header.present ? 'Present' : 'Missing'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
                      {header.explanation}
                    </p>

                    {header.value && (
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pl-6 break-all">
                        Value: {header.value.length > 160 ? `${header.value.slice(0, 160)}…` : header.value}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Sidebar: TLS Details + Recommendations */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    TLS Certificate Metadata
                  </h3>
                </div>
                {data.tls.available ? (
                  <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    <div className="px-5 py-3 flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Issuer</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">
                        {data.tls.issuer}
                      </dd>
                    </div>
                    <div className="px-5 py-3 flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Subject CN</dt>
                      <dd className="font-mono text-slate-900 dark:text-slate-100 text-right break-all">
                        {data.tls.subject}
                      </dd>
                    </div>
                    <div className="px-5 py-3 flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Protocol</dt>
                      <dd className="font-mono text-slate-900 dark:text-slate-100 text-right">
                        {data.tls.protocol || 'Unknown'}
                      </dd>
                    </div>
                    <div className="px-5 py-3 flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Expires In</dt>
                      <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100 text-right">
                        {data.tls.daysRemaining !== null ? `${data.tls.daysRemaining} days` : 'Unknown'}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <div className="p-5 text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                    {data.tls.error || 'No HTTPS/TLS certificate available on port 443.'}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Security Recommendations
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  {data.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
