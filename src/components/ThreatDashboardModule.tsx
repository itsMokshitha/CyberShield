import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  SAMPLE_THREAT_REPORTS,
  SECURITY_RECOMMENDATIONS,
  THREAT_CATEGORIES,
  type ThreatReport,
} from '../data/threatData';
import type { SessionScanEvent } from '../types/security';

interface ThreatDashboardModuleProps {
  sessionEvents: SessionScanEvent[];
  onClearHistory: () => void;
  onInspectUrl: (url: string) => void;
  onInspectMessage: (msg: string) => void;
}

const SEVERITY_FILTERS = ['All', 'Critical', 'High', 'Medium'] as const;

export function ThreatDashboardModule({
  sessionEvents,
  onClearHistory,
  onInspectUrl,
  onInspectMessage,
}: ThreatDashboardModuleProps) {
  const [severityFilter, setSeverityFilter] = useState<(typeof SEVERITY_FILTERS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(SAMPLE_THREAT_REPORTS[0].id);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_THREAT_REPORTS.filter((report) => {
      if (severityFilter !== 'All' && report.severity !== severityFilter) return false;
      if (
        q &&
        !report.title.toLowerCase().includes(q) &&
        !report.category.toLowerCase().includes(q) &&
        !report.targetSector.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [severityFilter, searchQuery]);

  const totalTrackedThreats = THREAT_CATEGORIES.reduce((sum, c) => sum + c.count, 0);
  const flaggedSessionScans = sessionEvents.filter(
    (e) => e.riskLevel === 'high' || e.riskLevel === 'suspicious'
  ).length;

  // Build SVG donut arcs
  const donutSegments = useMemo(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;
    return THREAT_CATEGORIES.map((cat) => {
      const length = (cat.sharePercent / 100) * circumference;
      const offset = -accumulated;
      accumulated += length;
      return { ...cat, length, offset, circumference };
    });
  }, []);

  const handleInspectIndicator = (report: ThreatReport) => {
    if (report.indicatorType === 'url') {
      onInspectUrl(report.sampleIndicator);
    } else {
      onInspectMessage(report.sampleIndicator);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Module 4 · Intelligence Overview
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
          Threat Intelligence Dashboard
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          Review active phishing categories, explore sample threat reports with testable indicators,
          track your local scan statistics, and apply practical defense recommendations.
        </p>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Cataloged Phishing Patterns (30d)</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {totalTrackedThreats.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across 5 primary social-engineering vectors
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Sample Threat Advisories</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {SAMPLE_THREAT_REPORTS.length}
          </p>
          <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">
            {SAMPLE_THREAT_REPORTS.filter((r) => r.severity === 'Critical').length} Critical ·{' '}
            {SAMPLE_THREAT_REPORTS.filter((r) => r.severity === 'High').length} High
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Your Local Scans Run</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {sessionEvents.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Recorded locally in this browser
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Suspicious / High-Risk Flags</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {flaggedSessionScans}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {sessionEvents.length > 0
              ? `${Math.round((flaggedSessionScans / sessionEvents.length) * 100)}% of your recent scans`
              : 'Run a scan in Modules 1, 3, 5, or 6'}
          </p>
        </div>
      </div>

      {/* Category Distribution + Detection Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Threat Category Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Share of analyzed phishing and impersonation incidents by attack vector
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 flex justify-center">
              <svg viewBox="0 0 150 150" className="w-40 h-40" role="img" aria-label="Threat category share chart">
                <g transform="rotate(-90 75 75)">
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.id}
                      cx="75"
                      cy="75"
                      r="56"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={`${seg.length - 2} ${seg.circumference}`}
                      strokeDashoffset={seg.offset}
                    />
                  ))}
                </g>
                <text
                  x="75"
                  y="72"
                  textAnchor="middle"
                  className="fill-slate-900 dark:fill-slate-50 font-mono text-lg font-bold tabular-nums"
                >
                  12.6k
                </text>
                <text
                  x="75"
                  y="88"
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                >
                  30-day dataset
                </text>
              </svg>
            </div>

            <div className="sm:col-span-7 space-y-3.5">
              {THREAT_CATEGORIES.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {cat.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {cat.count.toLocaleString()} ({cat.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${cat.sharePercent * 2.4}%`, maxWidth: '100%', backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Recommendations */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Core Security Recommendations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              High-impact defenses against modern phishing campaigns
            </p>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {SECURITY_RECOMMENDATIONS.map((item, idx) => (
              <div key={item.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <span className="font-mono text-xs text-sky-600 dark:text-sky-400 mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-7">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filterable Sample Threat Reports */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Sample Threat Intelligence Reports
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Expand any advisory to read mitigation steps or load its sample indicator into CyberShield scanners
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter reports..."
                className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              {SEVERITY_FILTERS.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    severityFilter === sev
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No threat reports match your current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredReports.map((report) => {
              const isOpen = expandedId === report.id;
              return (
                <div key={report.id} className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{report.id}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            report.severity === 'Critical'
                              ? 'font-semibold text-red-600 dark:text-red-400'
                              : report.severity === 'High'
                                ? 'font-semibold text-orange-600 dark:text-orange-400'
                                : 'font-semibold text-amber-600 dark:text-amber-400'
                          }
                        >
                          {report.severity} Severity
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{report.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{report.targetSector}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{report.detectedDate}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : report.id)}
                        className="text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                      >
                        {report.title}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleInspectIndicator(report)}
                        className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Test Sample in Scanner
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : report.id)}
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        aria-label={isOpen ? 'Collapse report' : 'Expand report'}
                      >
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm">
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.summary}</p>
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                          Sample Indicator ({report.indicatorType === 'url' ? 'Suspicious URL' : 'Phishing Text'})
                        </p>
                        <p className="font-mono text-xs text-slate-800 dark:text-slate-200 break-all">
                          {report.sampleIndicator}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Recommended Mitigations
                        </p>
                        <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {report.mitigation.map((m, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-mono text-sky-600 dark:text-sky-400">•</span>
                              <span>{m}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Local Detection History */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Local Scan Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Passwords from Module 2 are strictly excluded and never logged
            </p>
          </div>
          {sessionEvents.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          )}
        </div>

        {sessionEvents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No scans recorded yet in this session. Scan a URL, phishing message, IP address, or website
            to see detection statistics populate here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5 font-medium">Module</th>
                  <th className="py-2.5 px-4 font-medium">Target / Classification</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Score</th>
                  <th className="py-2.5 px-5 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessionEvents.slice(0, 10).map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {ev.module}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {ev.target}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          ev.riskLevel === 'high'
                            ? 'text-red-600 dark:text-red-400'
                            : ev.riskLevel === 'suspicious'
                              ? 'text-orange-600 dark:text-orange-400'
                              : ev.riskLevel === 'low'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {ev.riskLevel === 'safe' ? (
                          <ShieldCheck className="w-3.5 h-3.5" />
                        ) : ev.riskLevel === 'high' ? (
                          <ShieldAlert className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        {ev.riskLevel === 'high'
                          ? 'High Risk'
                          : ev.riskLevel === 'suspicious'
                            ? 'Suspicious'
                            : ev.riskLevel === 'low'
                              ? 'Caution'
                              : 'Safe / Nominal'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-right text-slate-900 dark:text-slate-100">
                      {ev.score}/100
                    </td>
                    <td className="py-2.5 px-5 font-mono text-xs tabular-nums text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
