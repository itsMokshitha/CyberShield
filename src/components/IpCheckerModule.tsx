import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Globe2,
  Info,
  Loader2,
  Network,
  Search,
  Server,
} from 'lucide-react';
import type { IpLookupResponse, SessionScanEvent } from '../types/security';

interface IpCheckerModuleProps {
  initialIp?: string;
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
}

const SAMPLE_IPS = [
  { label: '8.8.8.8 (Google DNS)', ip: '8.8.8.8' },
  { label: '1.1.1.1 (Cloudflare)', ip: '1.1.1.1' },
  { label: '203.0.113.42 (Test-Net)', ip: '203.0.113.42' },
  { label: '192.168.1.1 (Private LAN)', ip: '192.168.1.1' },
];

export function IpCheckerModule({ initialIp, onScanRecorded }: IpCheckerModuleProps) {
  const [ipInput, setIpInput] = useState(initialIp || '8.8.8.8');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IpLookupResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookupIp = async (targetIp: string, record = true) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ip-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip: targetIp }),
      });
      const json = (await res.json()) as IpLookupResponse & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Unable to inspect IP address.');
      }
      setData(json);
      if (targetIp === 'self' && json.ip) {
        setIpInput(json.ip);
      }
      if (record) {
        onScanRecorded({
          module: 'IP Checker',
          target: json.ip,
          riskLevel: json.isPublic ? 'safe' : 'low',
          score: json.isPublic ? 10 : 25,
        });
      }
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Network error while querying IP intelligence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialIp) {
      setIpInput(initialIp);
      lookupIp(initialIp, true);
    } else if (!data) {
      lookupIp('8.8.8.8', false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialIp]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 5 · Network Intelligence
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
          IP Information Checker
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          Inspect any IPv4 or IPv6 address using live public IP intelligence and reverse DNS lookups,
          paired with plain-language explanations of what every network attribute means.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupIp(ipInput.trim(), true);
        }}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <label
          htmlFor="ip-checker-input"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          IPv4 or IPv6 Address
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Network className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="ip-checker-input"
              type="text"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              placeholder="e.g., 8.8.8.8 or 2606:4700:4700::1111"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              disabled={loading}
              className="h-11 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Lookup IP
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => lookupIp('self', true)}
              className="h-11 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
              Check My IP
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Examples:</span>
          {SAMPLE_IPS.map((s) => (
            <button
              key={s.ip}
              type="button"
              onClick={() => {
                setIpInput(s.ip);
                lookupIp(s.ip, true);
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
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-3 animate-pulse">
          <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="h-16 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
            <div className="h-16 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
          </div>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Primary IP Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.version} · {data.scope} · {data.rfc}
                </p>
                <h2 className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {data.ip}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Routing Classification</p>
                <p
                  className={`text-sm font-semibold ${
                    data.isPublic
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {data.isPublic ? 'Public Internet Address' : 'Non-Public / Special Range'}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {data.scopeDescription}
            </p>
          </div>

          {/* Telemetry Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <Server className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Network &amp; Autonomous System Details
                </h3>
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">ASN</dt>
                  <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 text-right">
                    {data.asn}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Organization</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">
                    {data.org}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">ISP</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">
                    {data.isp}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Reverse DNS (PTR)</dt>
                  <dd className="font-mono text-xs text-slate-900 dark:text-slate-100 text-right break-all">
                    {data.reverseDns.length > 0 ? data.reverseDns.join(', ') : 'No PTR record published'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Approximate Geographic Context
                </h3>
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Country</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">
                    {data.country}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Region / City</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100 text-right">
                    {data.city}, {data.region}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Timezone</dt>
                  <dd className="font-mono text-xs text-slate-900 dark:text-slate-100 text-right">
                    {data.timezone}
                  </dd>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Coordinates</dt>
                  <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100 text-right">
                    {data.latitude !== null && data.longitude !== null
                      ? `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
                      : 'Not applicable'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* What This Information Means */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                What This Information Means
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Security Interpretation for {data.ip}
                </p>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {data.securityNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="font-mono text-xs text-sky-600 dark:text-sky-400 mt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Concepts Explained
                </p>
                <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <p>
                    <strong className="text-slate-900 dark:text-slate-200">ASN (Autonomous System Number):</strong>{' '}
                    Identifies the network operator (ISP, university, or cloud provider) responsible for
                    routing traffic for this IP block via BGP.
                  </p>
                  <p>
                    <strong className="text-slate-900 dark:text-slate-200">Reverse DNS (PTR):</strong>{' '}
                    Maps an IP address back to a domain name. Security analysts compare PTR records with
                    claimed email sender domains to catch spoofed mail servers.
                  </p>
                  <p>
                    <strong className="text-slate-900 dark:text-slate-200">Public vs. Private Scope:</strong>{' '}
                    RFC 1918 private IPs (10.x, 172.16.x, 192.168.x) exist only inside local networks and
                    cannot uniquely identify an external internet host.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
