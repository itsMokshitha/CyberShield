import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileSearch,
  Lock,
  LockOpen,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  analyzeEmailHeaders,
  type AuthVerdict,
  type EmailHeaderAnalysisResult,
} from '../engines/emailHeaderAnalyzer';
import type { SessionScanEvent } from '../types/security';
import { downloadSecurityReportHtml } from '../utils/reportExport';
import { RiskGauge } from './RiskGauge';

interface EmailHeaderModuleProps {
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
  onInspectIp: (ip: string) => void;
}

const SAMPLE_HEADERS = [
  {
    label: 'Spoofed Bank Header (SPF/DMARC Fail)',
    raw: `Delivered-To: student@campus.edu
Received: by mx.campus.edu with ESMTPS id k9si192014abc
        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384);
        Wed, 09 Dec 2026 09:14:22 +0000 (UTC)
Received: from mail-relay-44.secure-verify-bank.xyz ([203.0.113.88])
        by mx.campus.edu with SMTP id p81mr482910;
        Wed, 09 Dec 2026 09:14:19 +0000 (UTC)
Authentication-Results: mx.campus.edu;
        spf=fail (sender IP 203.0.113.88 is not authorized for mybank.com) smtp.mailfrom=alerts@secure-verify-bank.xyz;
        dkim=fail reason="signature verification failed" header.d=mybank.com;
        dmarc=fail (p=REJECT) header.from=mybank.com
Return-Path: <bounce-9482@secure-verify-bank.xyz>
From: "MyBank Fraud Security" <alerts@mybank.com>
Reply-To: "Verification Desk" <claims-dept@free-mail-collect.top>
To: student@campus.edu
Subject: URGENT: Your Account Access Has Been Suspended
Date: Wed, 09 Dec 2026 09:14:15 +0000
Message-ID: <93847291.phish@secure-verify-bank.xyz>`,
  },
  {
    label: 'Executive BEC Header (Free Webmail)',
    raw: `Delivered-To: finance@company.org
Received: by mail.company.org with ESMTPS id m20si99210xyz
        (version=TLS1_3); Wed, 09 Dec 2026 11:05:10 +0000 (UTC)
Received: from mail-qt1-f172.google.com ([209.85.160.172])
        by mail.company.org with ESMTPS id r41mr21182;
        Wed, 09 Dec 2026 11:05:08 +0000 (UTC)
Authentication-Results: mail.company.org;
        spf=pass smtp.mailfrom=exec.urgent.desk99@gmail.com;
        dkim=pass header.d=gmail.com;
        dmarc=pass header.from=gmail.com
Return-Path: <exec.urgent.desk99@gmail.com>
From: "CEO Office — Executive Director" <exec.urgent.desk99@gmail.com>
Reply-To: <wire-approvals@external-consultant.xyz>
To: finance@company.org
Subject: Confidential Wire Transfer Needed Today
Date: Wed, 09 Dec 2026 11:05:05 +0000
Message-ID: <CADx82kLp9@mail.gmail.com>`,
  },
  {
    label: 'Authentic Verified Header',
    raw: `Delivered-To: developer@example.edu
Received: by mx.example.edu with ESMTPS id a14si829101
        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384);
        Wed, 09 Dec 2026 12:30:04 +0000 (UTC)
Received: from out-23.smtp.github.com ([192.30.252.206])
        by mx.example.edu with ESMTPS id z90mr10293;
        Wed, 09 Dec 2026 12:30:02 +0000 (UTC)
Authentication-Results: mx.example.edu;
        spf=pass (domain of noreply@github.com designates 192.30.252.206 as permitted sender) smtp.mailfrom=noreply@github.com;
        dkim=pass header.d=github.com;
        dmarc=pass (p=REJECT) header.from=github.com
Return-Path: <noreply@github.com>
From: GitHub <noreply@github.com>
To: developer@example.edu
Subject: [GitHub] A new SSH key was added to your account
Date: Wed, 09 Dec 2026 12:30:01 +0000
Message-ID: <github-notif-88291@github.com>`,
  },
];

function verdictMeta(verdict: AuthVerdict) {
  switch (verdict) {
    case 'pass':
      return { label: 'PASS', color: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 };
    case 'fail':
      return { label: 'FAIL', color: 'text-red-600 dark:text-red-400', Icon: XCircle };
    case 'softfail':
      return { label: 'SOFTFAIL', color: 'text-orange-600 dark:text-orange-400', Icon: AlertTriangle };
    case 'neutral':
      return { label: 'NEUTRAL', color: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle };
    case 'error':
      return { label: 'ERROR', color: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle };
    default:
      return { label: 'NOT FOUND', color: 'text-slate-500 dark:text-slate-400', Icon: FileSearch };
  }
}

export function EmailHeaderModule({
  onScanRecorded,
  onInspectIp,
}: EmailHeaderModuleProps) {
  const [rawHeaders, setRawHeaders] = useState(SAMPLE_HEADERS[0].raw);
  const [result, setResult] = useState<EmailHeaderAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = (raw: string, record = true) => {
    setError(null);
    try {
      const scan = analyzeEmailHeaders(raw);
      setResult(scan);
      if (record) {
        onScanRecorded({
          module: 'Email Forensics',
          target: scan.identity.fromDomain || scan.identity.subject || 'Email Headers',
          riskLevel: scan.riskLevel,
          score: scan.riskScore,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to parse email headers.');
    }
  };

  useEffect(() => {
    runAnalysis(rawHeaders, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExport = () => {
    if (!result) return;
    downloadSecurityReportHtml({
      moduleName: 'Email Header Forensics Analyzer',
      target: result.identity.fromRaw || result.identity.subject || 'Raw Email Headers',
      verdict: result.verdictLabel,
      scoreLabel: `Risk ${result.riskScore}/100`,
      summary: result.summary,
      sections: [
        {
          heading: 'Authentication Results (SPF / DKIM / DMARC)',
          items: result.authChecks.map((c) => ({
            label: c.protocol,
            value: `${c.verdict.toUpperCase()} — ${c.detail}`,
            status: c.verdict === 'pass' ? 'safe' : c.verdict === 'fail' ? 'danger' : 'warning',
          })),
        },
        {
          heading: 'Sender Identity & Alignment',
          items: [
            { label: 'From', value: result.identity.fromRaw || 'Not present' },
            { label: 'Reply-To', value: result.identity.replyToRaw || 'None', status: result.identity.replyToMismatch ? 'danger' : 'neutral' },
            { label: 'Return-Path', value: result.identity.returnPathRaw || 'Not present', status: result.identity.returnPathMismatch ? 'warning' : 'neutral' },
            { label: 'Originating IP', value: result.originatingIp || 'Not extracted' },
          ],
        },
        {
          heading: 'Forensic Findings',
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
            Module 8 · Email Forensics
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Email Header Forensics Analyzer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Paste raw email headers (from Gmail &ldquo;Show Original&rdquo; or Outlook &ldquo;View
            Message Source&rdquo;) to inspect SPF, DKIM, and DMARC verdicts, detect Reply-To or
            Return-Path spoofing, and trace every mail relay hop locally.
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
          runAnalysis(rawHeaders, true);
        }}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="email-header-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Raw Email Headers (RFC 5322)
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Parsed 100% locally in your browser
          </span>
        </div>

        <textarea
          id="email-header-input"
          rows={7}
          value={rawHeaders}
          onChange={(e) => setRawHeaders(e.target.value)}
          spellCheck={false}
          placeholder="Received: from mail.example.com ...&#10;Authentication-Results: ...&#10;From: ...&#10;Reply-To: ..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Sample headers:</span>
            {SAMPLE_HEADERS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setRawHeaders(sample.raw);
                  runAnalysis(sample.raw, true);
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
                setRawHeaders('');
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
              Analyze Headers
            </button>
          </div>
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

      {result && (
        <div className="space-y-6">
          {/* Risk Overview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={result.riskScore}
                  label={
                    result.riskLevel === 'high'
                      ? 'High Spoofing Risk'
                      : result.riskLevel === 'suspicious'
                        ? 'Suspicious'
                        : result.riskLevel === 'low'
                          ? 'Caution'
                          : 'Verified'
                  }
                  riskLevel={result.riskLevel}
                />
              </div>

              <div className="lg:col-span-9 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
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

                  {result.originatingIp && (
                    <button
                      type="button"
                      onClick={() => onInspectIp(result.originatingIp!)}
                      className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect Origin IP ({result.originatingIp})
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.summary}
                </p>

                {result.identity.subject && (
                  <p className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 truncate">
                    Subject:{' '}
                    <strong className="text-slate-800 dark:text-slate-200 font-medium">
                      {result.identity.subject}
                    </strong>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SPF / DKIM / DMARC Auth Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.authChecks.map((check) => {
              const { label, color, Icon } = verdictMeta(check.verdict);
              return (
                <div
                  key={check.protocol}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {check.protocol}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {check.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Sender Identity Spoofing Check + Forensic Findings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Sender Identity Alignment
                </h3>
              </div>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                <div className="px-5 py-3.5 space-y-1">
                  <dt className="text-slate-500 dark:text-slate-400">Visible From Header</dt>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 break-all">
                    {result.identity.fromRaw || 'Not present'}
                  </dd>
                </div>
                <div className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Reply-To Header</dt>
                    {result.identity.replyToMismatch && (
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        Domain Mismatch
                      </span>
                    )}
                  </div>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 break-all">
                    {result.identity.replyToRaw || 'None (replies go to From address)'}
                  </dd>
                </div>
                <div className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Return-Path (Envelope)</dt>
                    {result.identity.returnPathMismatch && (
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        Domain Mismatch
                      </span>
                    )}
                  </div>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 break-all">
                    {result.identity.returnPathRaw || 'Not present'}
                  </dd>
                </div>
                <div className="px-5 py-3.5 space-y-1">
                  <dt className="text-slate-500 dark:text-slate-400">Message-ID</dt>
                  <dd className="font-mono text-slate-700 dark:text-slate-300 break-all">
                    {result.identity.messageId || 'Not present'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Forensic Findings &amp; Risk Points
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {result.findings.length} checks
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
                      <p className="text-xs text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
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
          </div>

          {/* Mail Relay Hop Trace Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Mail Relay Hop Trace (Chronological)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Reconstructed from Received headers (sender origin to recipient mail server)
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {result.hops.length} {result.hops.length === 1 ? 'hop' : 'hops'}
              </span>
            </div>

            {result.hops.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
                No &ldquo;Received:&rdquo; relay headers were found in the pasted text.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-5 font-medium">Hop</th>
                      <th className="py-2.5 px-4 font-medium">From Server</th>
                      <th className="py-2.5 px-4 font-medium">Received By</th>
                      <th className="py-2.5 px-4 font-medium">IP Address</th>
                      <th className="py-2.5 px-4 font-medium">Transport</th>
                      <th className="py-2.5 px-5 font-medium text-right">Delay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.hops.map((hop) => (
                      <tr key={hop.hopNumber} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-5 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          #{hop.hopNumber}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                          {hop.fromHost}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                          {hop.byHost}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {hop.ipAddress ? (
                            <button
                              type="button"
                              onClick={() => onInspectIp(hop.ipAddress!)}
                              className="text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              {hop.ipAddress}
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              hop.encrypted
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {hop.encrypted ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <LockOpen className="w-3 h-3" />
                            )}
                            {hop.protocol || (hop.encrypted ? 'TLS' : 'Plain')}
                          </span>
                        </td>
                        <td className="py-3 px-5 font-mono tabular-nums text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {hop.delaySeconds !== null ? `+${hop.delaySeconds}s` : 'Origin'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
