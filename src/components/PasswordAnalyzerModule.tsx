import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { analyzePasswordLocally, generateSecurePassphrase } from '../engines/passwordAnalyzer';

const TEST_PASSWORDS = [
  { label: 'Weak Common', value: 'P@ssw0rd2026!' },
  { label: 'Keyboard Walk', value: 'Qwerty123456' },
  { label: 'Strong Passphrase', value: 'Cobalt-Lantern-84#-Summit-Quartz' },
];

interface BreachCheckState {
  status: 'idle' | 'loading' | 'pwned' | 'safe' | 'error';
  count: number;
  prefixSent: string;
  errorMessage?: string;
}

async function sha1HexUpper(input: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Local cryptographic hashing requires a secure HTTPS browser context.');
  }
  const bytes = new TextEncoder().encode(input);
  const digest = await window.crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export function PasswordAnalyzerModule() {
  const [password, setPassword] = useState('P@ssw0rd2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [breachState, setBreachState] = useState<BreachCheckState>({
    status: 'idle',
    count: 0,
    prefixSent: '',
  });

  const analysis = useMemo(() => analyzePasswordLocally(password), [password]);

  // Reset breach result whenever password text changes
  useEffect(() => {
    setBreachState({ status: 'idle', count: 0, prefixSent: '' });
  }, [password]);

  const handleGenerate = () => {
    const generated = generateSecurePassphrase();
    setPassword(generated);
    setShowPassword(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleBreachCheck = async () => {
    if (!password) return;
    setBreachState({ status: 'loading', count: 0, prefixSent: '' });
    try {
      const fullHash = await sha1HexUpper(password);
      const prefix = fullHash.slice(0, 5);
      const suffix = fullHash.slice(5);

      const res = await fetch(`/api/hibp-range/${prefix}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({ error: 'Breach lookup failed.' }));
        throw new Error(errJson.error || 'Breach lookup unavailable.');
      }

      const body = await res.text();
      const lines = body.split(/\r?\n/);
      let matchCount = 0;

      for (const line of lines) {
        const [hashSuffix, countStr] = line.split(':');
        if (hashSuffix && hashSuffix.trim().toUpperCase() === suffix) {
          matchCount = Number.parseInt(countStr?.trim() || '0', 10) || 0;
          break;
        }
      }

      setBreachState({
        status: matchCount > 0 ? 'pwned' : 'safe',
        count: matchCount,
        prefixSent: prefix,
      });
    } catch (err) {
      setBreachState({
        status: 'error',
        count: 0,
        prefixSent: '',
        errorMessage: err instanceof Error ? err.message : 'Unable to complete breach check.',
      });
    }
  };

  const activeSegments =
    !password
      ? 0
      : analysis.score >= 82
        ? 5
        : analysis.score >= 62
          ? 4
          : analysis.score >= 42
            ? 3
            : analysis.score >= 22
              ? 2
              : 1;

  const meterColor =
    activeSegments >= 5
      ? 'bg-emerald-500'
      : activeSegments === 4
        ? 'bg-teal-500'
        : activeSegments === 3
          ? 'bg-amber-500'
          : activeSegments === 2
            ? 'bg-orange-500'
            : 'bg-red-500';

  const tierTextColor =
    activeSegments >= 4
      ? 'text-emerald-600 dark:text-emerald-400'
      : activeSegments === 3
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-red-600 dark:text-red-400';

  const criteriaItems = [
    { label: 'At least 12 characters', met: analysis.criteria.length12 },
    { label: 'Lowercase letters (a–z)', met: analysis.criteria.hasLower },
    { label: 'Uppercase letters (A–Z)', met: analysis.criteria.hasUpper },
    { label: 'Numbers (0–9)', met: analysis.criteria.hasNumber },
    { label: 'Symbols (!@#$%^&*)', met: analysis.criteria.hasSymbol },
    { label: 'No common or sequential patterns', met: analysis.criteria.noCommonPattern },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 2 · Core Feature
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
          Password Security Analyzer
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          Evaluates password entropy, detects breached words and predictable patterns locally, and
          offers an optional k-Anonymity public breach check that never sends your password or full hash.
        </p>
      </div>

      {/* Password Input + Strength Meter */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="password-analyzer-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Enter Password to Evaluate Locally
          </label>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            <Shield className="w-3.5 h-3.5" />
            Processed locally · Never stored
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="password-analyzer-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder="Type or generate a password..."
              className="w-full h-11 pl-10 pr-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!password}
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 disabled:opacity-40 cursor-pointer"
                aria-label="Copy password"
                title="Copy password"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="h-11 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Passphrase
          </button>
        </div>

        {/* Segmented Strength Meter */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Strength Rating:{' '}
              <strong className={password ? tierTextColor : 'text-slate-400'}>
                {password ? analysis.tier : 'Not entered'}
              </strong>
            </span>
            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
              Score {analysis.score}/100 · {analysis.entropyBits} bits entropy
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2" role="meter" aria-valuenow={analysis.score} aria-valuemin={0} aria-valuemax={100}>
            {[1, 2, 3, 4, 5].map((segment) => (
              <div
                key={segment}
                className={`h-2 rounded-full transition-colors ${
                  segment <= activeSegments ? meterColor : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Quick examples */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Try examples:</span>
          {TEST_PASSWORDS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setPassword(item.value);
                setShowPassword(true);
              }}
              className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          {password && (
            <button
              type="button"
              onClick={() => setPassword('')}
              className="px-2.5 py-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Private k-Anonymity Public Data Breach Check */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Private Public Breach Lookup (k-Anonymity)
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Hashes your password locally with SHA-1 and sends only the first 5 hex characters to
              Have I Been Pwned. The remaining 35 characters stay strictly in your browser so your
              password is never exposed.
            </p>
          </div>
          <button
            type="button"
            disabled={!password || breachState.status === 'loading'}
            onClick={handleBreachCheck}
            className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {breachState.status === 'loading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking Breaches...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                Check Public Breaches
              </>
            )}
          </button>
        </div>

        {breachState.status === 'pwned' && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-red-800 dark:text-red-300">
                Exposed in Public Data Breaches ({breachState.count.toLocaleString()} occurrences)
              </p>
              <p className="text-xs text-red-700 dark:text-red-300/90 leading-relaxed">
                This password has appeared in real leaked breach databases and should never be used.
                Generate a unique passphrase above. Only SHA-1 prefix{' '}
                <code className="font-mono font-semibold">{breachState.prefixSent}</code> was queried.
              </p>
            </div>
          </div>
        )}

        {breachState.status === 'safe' && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                Not Found in Known Public Data Breaches
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300/90 leading-relaxed">
                No match was found in the Have I Been Pwned breach corpus for SHA-1 prefix{' '}
                <code className="font-mono font-semibold">{breachState.prefixSent}</code>. Still
                ensure your password meets strong entropy and length criteria below.
              </p>
            </div>
          </div>
        )}

        {breachState.status === 'error' && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{breachState.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Cracking Time Estimates Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Online Throttled Attack (10/sec)</p>
          <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {analysis.crackTimes.onlineThrottled}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Rate-limited web login form with lockout protection.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Offline Slow Hash (bcrypt / 10k/sec)</p>
          <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {analysis.crackTimes.offlineSlowHash}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Leaked database protected by modern salted slow hashing.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Offline Fast GPU Rig (10B/sec)</p>
          <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {analysis.crackTimes.offlineFastGpu}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Worst-case leaked legacy MD5/SHA-1 hash cluster.
          </p>
        </div>
      </div>

      {/* Criteria & Pattern Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Strength Checklist
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {password.length} chars · pool {analysis.poolSize}
            </span>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {criteriaItems.map((item) => (
              <li key={item.label} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <span className={item.met ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}>
                  {item.label}
                </span>
                {item.met ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-300 dark:text-slate-700 shrink-0" />
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Detected Weaknesses &amp; Common Patterns
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {analysis.detectedPatterns.length} flagged
              </span>
            </div>
            {analysis.detectedPatterns.length === 0 ? (
              <div className="p-5 flex items-center gap-3 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {password
                    ? 'No common password patterns, keyboard walks, or predictable structures detected.'
                    : 'Enter a password above to run local pattern checks.'}
                </span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {analysis.detectedPatterns.map((issue, idx) => (
                  <div key={idx} className="p-5 space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          issue.severity === 'danger'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      />
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {issue.title}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
                      {issue.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Improvement Suggestions
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {analysis.suggestions.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
