import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileWarning,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  createSimulatedTestFile,
  inspectFileLocally,
  type FileInspectionResult,
} from '../engines/fileInspector';
import type { SessionScanEvent } from '../types/security';
import { downloadSecurityReportHtml } from '../utils/reportExport';
import { RiskGauge } from './RiskGauge';

interface FileInspectorModuleProps {
  onScanRecorded: (event: Omit<SessionScanEvent, 'id' | 'timestamp'>) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileInspectorModule({ onScanRecorded }: FileInspectorModuleProps) {
  const [result, setResult] = useState<FileInspectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<'sha256' | 'sha1' | null>(null);
  const [expectedHash, setExpectedHash] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runInspection = async (file: File, record = true) => {
    setError(null);
    setExpectedHash('');
    try {
      const scan = await inspectFileLocally(file);
      setResult(scan);
      if (record) {
        onScanRecorded({
          module: 'File Inspector',
          target: scan.fileName,
          riskLevel: scan.riskLevel,
          score: scan.riskScore,
        });
      }
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to inspect file.');
    }
  };

  useEffect(() => {
    runInspection(createSimulatedTestFile('disguised-exe'), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async (kind: 'sha256' | 'sha1', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHash(kind);
      setTimeout(() => setCopiedHash(null), 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleExportReport = () => {
    if (!result) return;
    downloadSecurityReportHtml({
      moduleName: 'File Hash & Hygiene Inspector',
      target: result.fileName,
      verdict: result.verdictLabel,
      scoreLabel: `Risk ${result.riskScore}/100`,
      summary: result.summary,
      sections: [
        {
          heading: 'Cryptographic Checksums & Binary Metadata',
          items: [
            { label: 'File Size', value: formatBytes(result.fileSizeBytes) },
            { label: 'Claimed Extension', value: result.claimedExtension },
            { label: 'Detected Magic Signature', value: result.detectedSignature },
            { label: 'Leading Magic Bytes (Hex)', value: result.magicHexPreview },
            { label: 'SHA-256 Checksum', value: result.sha256 },
            { label: 'SHA-1 Checksum', value: result.sha1 },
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

  const trimmedExpected = expectedHash.trim().toLowerCase();
  const hashMatchState =
    !trimmedExpected || !result
      ? null
      : trimmedExpected === result.sha256.toLowerCase() || trimmedExpected === result.sha1.toLowerCase()
        ? 'match'
        : 'mismatch';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 10 · Local Binary Forensics
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            File Hash &amp; Malware Hygiene Inspector
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Computes SHA-256 &amp; SHA-1 checksums and inspects raw binary magic bytes 100% locally
            in your browser to catch disguised executables, double extensions, and macro threats
            without ever uploading your file.
          </p>
        </div>

        {result && (
          <button
            type="button"
            onClick={handleExportReport}
            className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        )}
      </div>

      {/* Upload Dropzone & Simulated Samples */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Any File to Inspect Locally
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <Shield className="w-3.5 h-3.5" />
            Zero file upload · Processed strictly in browser memory
          </span>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) runInspection(file, true);
          }}
          className="rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <Upload className="w-6 h-6 text-slate-400 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Drop any file here to check its magic bytes &amp; SHA-256 checksum
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Up to 50 MB · Checks double extensions, Unicode spoofing, macro docs, and binary headers
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) runInspection(f, true);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Choose File
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Simulated test binaries:</span>
          <button
            type="button"
            onClick={() => runInspection(createSimulatedTestFile('disguised-exe'), true)}
            className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            Disguised Invoice.pdf.exe (PE Binary)
          </button>
          <button
            type="button"
            onClick={() => runInspection(createSimulatedTestFile('macro-doc'), true)}
            className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            Macro Office Document (.docm)
          </button>
          <button
            type="button"
            onClick={() => runInspection(createSimulatedTestFile('clean-png'), true)}
            className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            Clean PNG Image
          </button>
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
      </div>

      {result && (
        <div className="space-y-6">
          {/* Verdict Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
                <RiskGauge
                  score={result.riskScore}
                  label={
                    result.riskLevel === 'high'
                      ? 'High Risk File'
                      : result.riskLevel === 'suspicious'
                        ? 'Suspicious'
                        : result.riskLevel === 'low'
                          ? 'Caution'
                          : 'Clean Structure'
                  }
                  riskLevel={result.riskLevel}
                />
              </div>

              <div className="lg:col-span-9 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>{result.fileName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatBytes(result.fileSizeBytes)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Ext: {result.claimedExtension}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  {result.riskLevel === 'safe' ? (
                    <FileCheck2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : result.riskLevel === 'high' ? (
                    <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                  ) : (
                    <FileWarning className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {result.verdictLabel}
                  </h2>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.summary}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Detected Signature:{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {result.detectedSignature}
                    </strong>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Magic Bytes:{' '}
                    <strong className="font-mono text-slate-800 dark:text-slate-200">
                      {result.magicHexPreview}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cryptographic Hash & Checksum Verifier */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Cryptographic Checksums &amp; Integrity Verification
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">SHA-256</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha256', result.sha256)}
                    className="text-xs text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === 'sha256' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedHash === 'sha256' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                  {result.sha256}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">SHA-1</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha1', result.sha1)}
                    className="text-xs text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash === 'sha1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedHash === 'sha1' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                  {result.sha1}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label
                htmlFor="expected-hash-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Verify Against Official Checksum (paste expected SHA-256 or SHA-1)
              </label>
              <input
                id="expected-hash-input"
                type="text"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Paste publisher SHA-256 or SHA-1 hash to verify file integrity..."
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
              {hashMatchState === 'match' && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Exact cryptographic match — file integrity verified with zero tampering.
                </p>
              )}
              {hashMatchState === 'mismatch' && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Checksum mismatch — this file does NOT match the expected hash and may be modified or corrupted.
                </p>
              )}
            </div>
          </div>

          {/* Findings + Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Binary &amp; Filename Inspection Report
                </h3>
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

            <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                File Safety Guidance
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                {result.recommendations.map((rec, idx) => (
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
      )}
    </div>
  );
}
