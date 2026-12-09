import { CheckCircle2, Circle, Cloud, RotateCcw, ShieldCheck } from 'lucide-react';
import { RiskGauge } from './RiskGauge';

export interface ReadinessItem {
  id: string;
  domain: 'Account Defense' | 'Device & Updates' | 'Network & Browsing' | 'Backup & Recovery';
  title: string;
  detail: string;
  weight: number;
}

export const READINESS_ITEMS: ReadinessItem[] = [
  {
    id: 'chk-mfa-email',
    domain: 'Account Defense',
    title: 'Multi-Factor Authentication (MFA) enabled on primary email',
    detail: 'Your email resets every other account; protecting it with an authenticator app or passkey stops most takeovers.',
    weight: 12,
  },
  {
    id: 'chk-mfa-bank',
    domain: 'Account Defense',
    title: 'MFA & transaction alerts enabled on banking accounts',
    detail: 'Real-time login and spending alerts let you freeze unauthorized activity within seconds.',
    weight: 10,
  },
  {
    id: 'chk-password-manager',
    domain: 'Account Defense',
    title: 'Using a reputable password manager',
    detail: 'Password managers generate strong random credentials and refuse to autofill on lookalike phishing sites.',
    weight: 10,
  },
  {
    id: 'chk-unique-passwords',
    domain: 'Account Defense',
    title: 'Unique passwords for every important service',
    detail: 'Prevents credential-stuffing attacks when a third-party website suffers a data breach.',
    weight: 10,
  },
  {
    id: 'chk-passkeys',
    domain: 'Account Defense',
    title: 'Passkeys or hardware keys configured where available',
    detail: 'Phishing-resistant cryptographic login bound strictly to the genuine website origin.',
    weight: 8,
  },
  {
    id: 'chk-os-updates',
    domain: 'Device & Updates',
    title: 'Automatic OS security updates turned on',
    detail: 'Patches zero-day vulnerabilities across Windows, macOS, Linux, iOS, and Android promptly.',
    weight: 9,
  },
  {
    id: 'chk-browser-updates',
    domain: 'Device & Updates',
    title: 'Web browser updated & suspicious extensions removed',
    detail: 'Browsers are your primary exposure surface; remove unused extensions that request broad site permissions.',
    weight: 7,
  },
  {
    id: 'chk-disk-encryption',
    domain: 'Device & Updates',
    title: 'Full-disk encryption enabled (BitLocker / FileVault / LUKS)',
    detail: 'Protects personal documents and saved tokens if your laptop or phone is lost or stolen.',
    weight: 7,
  },
  {
    id: 'chk-dns-https',
    domain: 'Network & Browsing',
    title: 'HTTPS-Only mode & DNS-over-HTTPS enabled in browser',
    detail: 'Prevents downgrade attacks and shields DNS lookups on shared campus or café Wi-Fi.',
    weight: 6,
  },
  {
    id: 'chk-public-wifi',
    domain: 'Network & Browsing',
    title: 'Avoid banking or admin logins on untrusted public Wi-Fi',
    detail: 'Use cellular hotspots or a trusted VPN whenever accessing sensitive accounts away from home.',
    weight: 6,
  },
  {
    id: 'chk-phishing-verify',
    domain: 'Network & Browsing',
    title: 'Out-of-band verification habit for urgent money or OTP requests',
    detail: 'Always call or message via an independent official number before acting on urgent emails or SMS.',
    weight: 7,
  },
  {
    id: 'chk-encrypted-backup',
    domain: 'Backup & Recovery',
    title: 'Regular offline or cloud-versioned backups (3-2-1 rule)',
    detail: 'Protects your critical projects and photos from ransomware encryption or hardware failure.',
    weight: 8,
  },
];

export const ALLOWED_CHECKLIST_IDS = new Set(READINESS_ITEMS.map((i) => i.id));

const DOMAINS: ReadinessItem['domain'][] = [
  'Account Defense',
  'Device & Updates',
  'Network & Browsing',
  'Backup & Recovery',
];

interface CyberReadinessModuleProps {
  completedIds: string[];
  isCloudSynced: boolean;
  onToggleItem: (id: string) => void;
  onResetChecklist: () => void;
}

export function CyberReadinessModule({
  completedIds,
  isCloudSynced,
  onToggleItem,
  onResetChecklist,
}: CyberReadinessModuleProps) {
  const completedSet = new Set(completedIds);
  const totalWeight = READINESS_ITEMS.reduce((sum, i) => sum + i.weight, 0);
  const earnedWeight = READINESS_ITEMS.reduce(
    (sum, i) => (completedSet.has(i.id) ? sum + i.weight : sum),
    0
  );
  const score = Math.round((earnedWeight / totalWeight) * 100);

  const nextBestAction = READINESS_ITEMS.filter((i) => !completedSet.has(i.id)).sort(
    (a, b) => b.weight - a.weight
  )[0];

  const tierLabel =
    score >= 85
      ? 'Resilient Posture'
      : score >= 60
        ? 'Solid Foundation'
        : score >= 35
          ? 'Developing Defense'
          : 'High Exposure';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 12 · Personal Security Audit
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Personal Cyber Readiness Scorecard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Audit your everyday security posture across accounts, devices, networks, and backups to
            calculate a weighted Cyber Readiness Score and uncover your highest-impact next step.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isCloudSynced && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Cloud className="w-3.5 h-3.5" />
              Synced to Account
            </span>
          )}
          {completedIds.length > 0 && (
            <button
              type="button"
              onClick={onResetChecklist}
              className="h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Audit
            </button>
          )}
        </div>
      </div>

      {/* Overview Score & Domain Breakdown */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-3 flex justify-center lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
            <RiskGauge score={score} label={tierLabel} invertColors />
          </div>

          <div className="lg:col-span-9 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {DOMAINS.map((domain) => {
                const domainItems = READINESS_ITEMS.filter((i) => i.domain === domain);
                const done = domainItems.filter((i) => completedSet.has(i.id)).length;
                const pct = Math.round((done / domainItems.length) * 100);
                return (
                  <div key={domain} className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                      {domain}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {done}/{domainItems.length}{' '}
                      <span className="text-xs font-normal text-slate-500">({pct}%)</span>
                    </p>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-sky-600 dark:bg-sky-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {nextBestAction ? (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  <strong className="text-sky-600 dark:text-sky-400">Highest-Impact Next Step:</strong>{' '}
                  {nextBestAction.title} (+{nextBestAction.weight} pts)
                </span>
                <button
                  type="button"
                  onClick={() => onToggleItem(nextBestAction.id)}
                  className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer whitespace-nowrap"
                >
                  Mark Completed
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                All 12 security hygiene controls completed — outstanding personal cyber resilience!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checklist Grouped by Domain */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {DOMAINS.map((domain) => {
          const items = READINESS_ITEMS.filter((i) => i.domain === domain);
          return (
            <div
              key={domain}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{domain}</h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {items.filter((i) => completedSet.has(i.id)).length}/{items.length} done
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => {
                  const checked = completedSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleItem(item.id)}
                      className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex items-start gap-3 cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 dark:text-slate-700 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-sm font-medium ${
                              checked
                                ? 'text-slate-500 dark:text-slate-400 line-through'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                            +{item.weight} pts
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
