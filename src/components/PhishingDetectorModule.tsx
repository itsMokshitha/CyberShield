import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  Link2,
  MailWarning,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { analyzePhishingMessage } from '../engines/messageAnalyzer';
import type { MessageMatch, MessageScanResult, SessionScanEvent } from '../types/security';
import { downloadSecurityReportHtml } from '../utils/reportExport';
import { RiskGauge } from './RiskGauge';

interface PhishingDetectorModuleProps {
  initialMessage?: string;
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
  onInspectUrl: (url: string) => void;
}

const SAMPLE_MESSAGES = [
  {
    label: 'Bank Suspension SMS',
    text: 'URGENT ALERT: Dear valued customer, suspicious activity detected on your checking account. Your account will be suspended within 24 hours unless you verify your identity and share the OTP at http://secure-bank-kyc.verify-now.xyz/login immediately!',
  },
  {
    label: 'Fake Prize Reward',
    text: 'Congratulations!! You have won a $1,000 Free Gift Card from our Loyalty Rewards Program! Claim your prize today before this offer expires today: http://bit.ly/claim-reward-now',
  },
  {
    label: 'CEO Wire Fraud (BEC)',
    text: 'Hi, this is the CEO. I need an urgent wire transfer processed immediately for an acquisition. Please keep this confidential and do not tell anyone until I exit this meeting. Can you also buy Apple gift cards for our guests?',
  },
  {
    label: 'Legitimate Receipt',
    text: 'Hi Priya, thanks for your order #48291 with Campus Bookstore. Your textbook shipment is scheduled for Friday. You can view your order history anytime inside your account at https://example.com/orders.',
  },
];

const CATEGORY_LABELS: Record<MessageMatch['category'], { label: string; style: string }> = {
  urgency: {
    label: 'Urgency / Fear',
    style: 'bg-red-500/15 text-red-700 dark:text-red-300 border-b-2 border-red-500',
  },
  reward: {
    label: 'Fake Reward',
    style: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-b-2 border-amber-500',
  },
  credential: {
    label: 'Credential / Payment',
    style: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-b-2 border-rose-500',
  },
  authority: {
    label: 'Authority Impersonation',
    style: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-b-2 border-indigo-500',
  },
  link: {
    label: 'Suspicious Link',
    style: 'bg-orange-500/20 text-orange-800 dark:text-orange-300 border-b-2 border-orange-500 font-mono',
  },
  anomaly: {
    label: 'Action Lure',
    style: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-b-2 border-sky-500',
  },
};

export function PhishingDetectorModule({
  initialMessage,
  onScanRecorded,
  onInspectUrl,
}: PhishingDetectorModuleProps) {
  const [messageText, setMessageText] = useState(initialMessage || SAMPLE_MESSAGES[0].text);
  const [result, setResult] = useState<MessageScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatchIdx, setSelectedMatchIdx] = useState<number | null>(null);

  const runAnalysis = (text: string, record = true) => {
    setError(null);
    setSelectedMatchIdx(null);
    try {
      const scan = analyzePhishingMessage(text);
      setResult(scan);
      if (record) {
        onScanRecorded({
          module: 'Phishing Detector',
          target: scan.attackType,
          riskLevel: scan.riskLevel,
          score: scan.riskScore,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to analyze message.');
    }
  };

  useEffect(() => {
    if (initialMessage) {
      setMessageText(initialMessage);
      runAnalysis(initialMessage, true);
    } else if (!result) {
      runAnalysis(messageText, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  // Build safe React segments for highlighted text rendering (never uses innerHTML)
  const highlightedSegments = useMemo(() => {
    if (!result) return [];
    const text = messageText.trim();
    const parts: { text: string; match?: MessageMatch; matchIndex?: number }[] = [];
    let cursor = 0;
    result.matches.forEach((m, idx) => {
      if (m.start > cursor) {
        parts.push({ text: text.slice(cursor, m.start) });
      }
      parts.push({ text: text.slice(m.start, m.end), match: m, matchIndex: idx });
      cursor = m.end;
    });
    if (cursor < text.length) {
      parts.push({ text: text.slice(cursor) });
    }
    return parts;
  }, [result, messageText]);

  const handleExport = () => {
    if (!result) return;
    downloadSecurityReportHtml({
      moduleName: 'Phishing Message Detector',
      target: messageText.trim().slice(0, 260) + (messageText.trim().length > 260 ? '…' : ''),
      verdict: result.attackType,
      scoreLabel: `Risk ${result.riskScore}/100`,
      summary: result.summary,
      sections: [
        {
          heading: 'Detected Social Engineering Signals',
          items:
            result.explanations.length > 0
              ? result.explanations.map((e) => ({
                  label: `${e.title} (${CATEGORY_LABELS[e.category].label})`,
                  value: e.detail,
                  status: e.severity === 'danger' ? 'danger' : 'warning',
                }))
              : [{ label: 'Indicators', value: 'No phishing triggers detected.', status: 'safe' }],
        },
        ...(result.extractedUrls.length > 0
          ? [
              {
                heading: 'Embedded Links Analyzed',
                items: result.extractedUrls.map((u) => ({
                  label: u.rawUrl,
                  value: `${u.verdictLabel} (Score ${u.riskScore}/100)`,
                  status: u.riskScore >= 45 ? ('danger' as const) : u.riskScore >= 20 ? ('warning' as const) : ('safe' as const),
                })),
              },
            ]
          : []),
      ],
      recommendations: result.recommendations,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 3 · Core Feature
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Phishing Message Detector
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Paste any suspicious email or SMS message to detect urgency pressure, fake reward lures,
            credential harvesting phrases, and embedded malicious links with clear explanations.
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

      {/* Input Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAnalysis(messageText, true);
        }}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="phishing-message-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Email or SMS Content
          </label>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {messageText.length} characters
          </span>
        </div>

        <textarea
          id="phishing-message-input"
          rows={5}
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          placeholder="Paste a suspicious email or SMS message here..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Sample messages:</span>
            {SAMPLE_MESSAGES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setMessageText(sample.text);
                  runAnalysis(sample.text, true);
                }}
                className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMessageText('');
                setResult(null);
                setError(null);
              }}
              className="h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Analyze Message
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg p-3"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {result && (
        <div className="space-y-6">
          {/* Score & Classification Overview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={result.riskScore}
                  label={
                    result.riskLevel === 'high'
                      ? 'High Phishing Risk'
                      : result.riskLevel === 'suspicious'
                        ? 'Suspicious Message'
                        : result.riskLevel === 'low'
                          ? 'Minor Caution'
                          : 'Low Risk'
                  }
                  riskLevel={result.riskLevel}
                />
              </div>

              <div className="lg:col-span-9 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Detected Classification</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{result.matches.length} flagged spans</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{result.extractedUrls.length} links inspected</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {result.riskLevel === 'safe' ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : result.riskLevel === 'high' ? (
                    <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                  ) : (
                    <MailWarning className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {result.attackType}
                  </h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.summary}
                </p>

                {/* Indicator Count Strip */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
                  {(Object.keys(CATEGORY_LABELS) as MessageMatch['category'][]).map((cat) => (
                    <span
                      key={cat}
                      className={
                        result.categoryCounts[cat] > 0
                          ? 'font-medium text-slate-900 dark:text-slate-100'
                          : 'text-slate-400 dark:text-slate-600'
                      }
                    >
                      {CATEGORY_LABELS[cat].label}:{' '}
                      <strong className="font-mono tabular-nums">{result.categoryCounts[cat]}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Highlighted Message Inspector */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Highlighted Message Inspection
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click any highlighted phrase to inspect why it was flagged
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-sm leading-7 text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
              {highlightedSegments.map((seg, i) =>
                seg.match ? (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedMatchIdx(seg.matchIndex ?? null)}
                    className={`inline px-1 py-0.5 rounded-sm transition-opacity hover:opacity-80 cursor-pointer ${
                      CATEGORY_LABELS[seg.match.category].style
                    }`}
                  >
                    {seg.text}
                  </button>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>

            {selectedMatchIdx !== null && result.matches[selectedMatchIdx] && (
              <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-3.5 text-sm space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {CATEGORY_LABELS[result.matches[selectedMatchIdx].category].label} — &ldquo;
                  {result.matches[selectedMatchIdx].text}&rdquo;
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {result.matches[selectedMatchIdx].reason}
                </p>
              </div>
            )}
          </div>

          {/* Embedded Links & Explanations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Why This Message Was Flagged
                </h3>
              </div>
              {result.explanations.length === 0 ? (
                <div className="p-5 text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  No manipulative urgency, fake reward, or credential-harvesting phrases were detected.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.explanations.map((exp, idx) => (
                    <div key={idx} className="p-5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {exp.title}
                        </p>
                        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                          {CATEGORY_LABELS[exp.category].label}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {exp.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Extracted Links */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Extracted Links ({result.extractedUrls.length})
                </h3>
                {result.extractedUrls.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No URLs were found inside this message.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.extractedUrls.map((u, idx) => (
                      <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                        <p className="font-mono text-xs text-slate-800 dark:text-slate-200 break-all">
                          {u.rawUrl}
                        </p>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`font-semibold font-mono tabular-nums ${
                              u.riskScore >= 45
                                ? 'text-red-600 dark:text-red-400'
                                : u.riskScore >= 20
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            URL Risk: {u.riskScore}/100
                          </span>
                          <button
                            type="button"
                            onClick={() => onInspectUrl(u.rawUrl)}
                            className="text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Inspect in URL Scanner
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommendations */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Safety Guidance
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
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
        </div>
      )}
    </div>
  );
}
