import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Inbox,
  Link2,
  Mail,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

interface SimulatedEmail {
  id: string;
  senderName: string;
  senderEmail: string;
  replyTo?: string;
  spfDmarc: string;
  subject: string;
  time: string;
  preview: string;
  bodyParagraphs: string[];
  linkLabel?: string;
  linkRealUrl?: string;
  attachmentName?: string;
  isPhishing: boolean;
  clues: string[];
}

const SIMULATED_INBOX: SimulatedEmail[] = [
  {
    id: 'sim-1',
    senderName: 'Campus IT Security',
    senderEmail: 'helpdesk@university-auth-reset.xyz',
    replyTo: 'verify-desk@mail-collect.top',
    spfDmarc: 'SPF: fail · DMARC: fail',
    subject: 'ACTION REQUIRED: Mandatory Password Migration (Expires in 6 Hours)',
    time: '09:14 AM',
    preview: 'Your student email will be deactivated tonight unless you confirm your current credentials...',
    bodyParagraphs: [
      'Dear Valued Student,',
      'Our mail servers are completing an urgent security migration today. Accounts that are not re-verified within 6 hours will be permanently locked.',
      'Please click the secure migration link below and sign in with your current campus password to retain access.',
    ],
    linkLabel: 'https://portal.campus.edu/password-migration',
    linkRealUrl: 'http://campus.edu.verify-login-desk.xyz/auth/signin',
    isPhishing: true,
    clues: [
      'Sender domain uses ".xyz" instead of the university official domain, and SPF/DMARC both failed.',
      'Hovering/inspecting the link reveals it actually points to "verify-login-desk.xyz", not campus.edu.',
      'Artificial 6-hour permanent lockout deadline pressures rushed compliance.',
    ],
  },
  {
    id: 'sim-2',
    senderName: 'GitHub',
    senderEmail: 'noreply@github.com',
    spfDmarc: 'SPF: pass · DMARC: pass',
    subject: '[GitHub] Dependabot alert: 1 moderate severity vulnerability in dev dependency',
    time: '08:42 AM',
    preview: 'We found a potential security vulnerability in one of your repositories...',
    bodyParagraphs: [
      'Hi Mokshitha,',
      'Dependabot identified a moderate-severity advisory affecting a package in your repository "cybershield-web".',
      'You can review the advisory and pull request directly inside your GitHub Security tab.',
    ],
    linkLabel: 'Review alert on GitHub',
    linkRealUrl: 'https://github.com/settings/security-analysis',
    isPhishing: false,
    clues: [
      'Authentic sender address (@github.com) with verified SPF and DMARC pass.',
      'Link destination points cleanly to HTTPS on the genuine "github.com" domain.',
      'Calm, informational tone with no requests for passwords, OTPs, or payment details.',
    ],
  },
  {
    id: 'sim-3',
    senderName: 'Finance Director (Urgent)',
    senderEmail: 'director.office99@gmail.com',
    replyTo: 'urgent-vendor-pay@external-desk.cfd',
    spfDmarc: 'SPF: pass (gmail.com) · DMARC: pass (gmail.com)',
    subject: 'Confidential: Quick favor before board call',
    time: 'Yesterday',
    preview: 'Are you at your desk? I am stepping into an investor meeting and need an invoice paid...',
    bodyParagraphs: [
      'Hi,',
      'I am walking into a confidential board meeting and cannot take calls. We need to clear a $1,450 vendor invoice immediately via wire transfer or 3 Apple gift cards.',
      'Please keep this between us until the announcement goes live and reply once processed.',
    ],
    isPhishing: true,
    clues: [
      'Classic Business Email Compromise (BEC): claims executive authority from a free @gmail.com account.',
      'Reply-To redirects replies to an external ".cfd" domain.',
      'Combines urgency, secrecy ("keep this between us"), and irreversible payment (wire / gift cards).',
    ],
  },
  {
    id: 'sim-4',
    senderName: 'PayPal Billing Support',
    senderEmail: 'service@paypa1-resolution.top',
    spfDmarc: 'SPF: softfail · DMARC: fail',
    subject: 'Receipt for your $499.00 payment to CryptoVault Ltd',
    time: 'Yesterday',
    preview: 'You authorized a payment of $499.00 USD. If you did not make this purchase, cancel now...',
    bodyParagraphs: [
      'Dear Customer,',
      'A payment of $499.00 USD has been scheduled from your PayPal balance. If you did not authorize this transaction, download the attached dispute form or cancel below immediately.',
    ],
    linkLabel: 'Cancel Unauthorized Transaction',
    linkRealUrl: 'https://paypa1-resolution.top/dispute/verify-card',
    attachmentName: 'Dispute_Receipt_499.pdf.exe',
    isPhishing: true,
    clues: [
      'Typosquatted domain replaces "l" with "1" ("paypa1-resolution.top") on a high-abuse ".top" TLD.',
      'Disguised double-extension executable attachment ("Dispute_Receipt_499.pdf.exe").',
      'Fake high-dollar receipt triggers panic to rush the victim into clicking.',
    ],
  },
  {
    id: 'sim-5',
    senderName: 'Google Security',
    senderEmail: 'no-reply@accounts.google.com',
    spfDmarc: 'SPF: pass · DMARC: pass',
    subject: 'Security alert: New sign-in on Chrome on Linux',
    time: 'Dec 8',
    preview: 'Your Google Account was just signed in to from a new Chrome browser session...',
    bodyParagraphs: [
      'Your Google Account was just signed in to from Chrome on Linux.',
      'If this was you, no action is required. If you do not recognize this activity, review your recent devices directly in your Google Account security settings.',
    ],
    linkLabel: 'Check activity',
    linkRealUrl: 'https://myaccount.google.com/notifications',
    isPhishing: false,
    clues: [
      'Sent from official Google domain (@accounts.google.com) with SPF and DMARC pass.',
      'Destination link goes strictly to HTTPS on "myaccount.google.com".',
      'Does not threaten suspension or ask you to reply with a password or verification code.',
    ],
  },
  {
    id: 'sim-6',
    senderName: 'IEEE Student Branch',
    senderEmail: 'events@ieee.org',
    spfDmarc: 'SPF: pass · DMARC: pass',
    subject: 'Confirmation: Cybersecurity Workshop Seat Reserved (Friday 3 PM)',
    time: 'Dec 7',
    preview: 'Thank you for registering for the Network Defense & TLS Lab in Seminar Hall B...',
    bodyParagraphs: [
      'Hello,',
      'Your seat for the Friday 3:00 PM Hands-On Network Defense Workshop in Seminar Hall B is confirmed.',
      'Bring your laptop with a modern web browser. Slides will be posted after the session on the official event page.',
    ],
    linkLabel: 'View Workshop Schedule',
    linkRealUrl: 'https://events.ieee.org/workshops/network-defense',
    isPhishing: false,
    clues: [
      'Authentic sender (@ieee.org) matching the HTTPS destination domain ("events.ieee.org").',
      'Passed SPF and DMARC authentication with zero urgency threats or credential requests.',
    ],
  },
];

interface InboxSimulatorModuleProps {
  bestScore: number;
  onBestScoreUpdate: (scorePct: number) => void;
}

export function InboxSimulatorModule({
  bestScore,
  onBestScoreUpdate,
}: InboxSimulatorModuleProps) {
  const [selectedId, setSelectedId] = useState<string>(SIMULATED_INBOX[0].id);
  const [decisions, setDecisions] = useState<Record<string, 'phishing' | 'safe'>>({});
  const [showHeaders, setShowHeaders] = useState(false);
  const [previewedLink, setPreviewedLink] = useState<string | null>(null);

  const activeEmail = SIMULATED_INBOX.find((e) => e.id === selectedId) || SIMULATED_INBOX[0];
  const triagedCount = Object.keys(decisions).length;
  const correctCount = SIMULATED_INBOX.filter((email) => {
    const choice = decisions[email.id];
    if (!choice) return false;
    return (choice === 'phishing') === email.isPhishing;
  }).length;
  const accuracyPct =
    triagedCount > 0 ? Math.round((correctCount / SIMULATED_INBOX.length) * 100) : 0;
  const allComplete = triagedCount === SIMULATED_INBOX.length;

  useEffect(() => {
    if (allComplete && accuracyPct > bestScore) {
      onBestScoreUpdate(accuracyPct);
    }
  }, [allComplete, accuracyPct, bestScore, onBestScoreUpdate]);

  const handleSelectEmail = (id: string) => {
    setSelectedId(id);
    setShowHeaders(false);
    setPreviewedLink(null);
  };

  const handleDecision = (choice: 'phishing' | 'safe') => {
    if (decisions[activeEmail.id]) return;
    setDecisions((prev) => ({ ...prev, [activeEmail.id]: choice }));
  };

  const handleReset = () => {
    setDecisions({});
    setSelectedId(SIMULATED_INBOX[0].id);
    setShowHeaders(false);
    setPreviewedLink(null);
  };

  const activeDecision = decisions[activeEmail.id];
  const activeWasCorrect =
    activeDecision !== undefined && (activeDecision === 'phishing') === activeEmail.isPhishing;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Module 11 · Practical Simulation
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Interactive Phishing Inbox Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Triage realistic incoming emails by inspecting sender domains, SPF/DMARC headers,
            attachments, and hover-preview URLs before deciding whether each message is safe or phishing.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Triaged <strong className="text-slate-900 dark:text-slate-100">{triagedCount}/{SIMULATED_INBOX.length}</strong> · Best{' '}
            <strong className="text-sky-600 dark:text-sky-400">{bestScore}%</strong>
          </span>
          {triagedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Inbox
            </button>
          )}
        </div>
      </div>

      {allComplete && (
        <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Inbox Triage Complete — {correctCount} of {SIMULATED_INBOX.length} Correct ({accuracyPct}%)
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {accuracyPct >= 83
                ? 'Excellent analyst instincts! You spotted deceptive sender headers, typosquatted links, and BEC traps.'
                : 'Review any missed emails below by inspecting their SPF/DMARC headers and hidden link URLs.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="h-9 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Split Inbox Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Email List */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
              <Inbox className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Simulated Inbox
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {SIMULATED_INBOX.length - triagedCount} pending
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {SIMULATED_INBOX.map((email) => {
              const chosen = decisions[email.id];
              const correct = chosen !== undefined && (chosen === 'phishing') === email.isPhishing;
              const isSelected = email.id === activeEmail.id;
              return (
                <button
                  key={email.id}
                  type="button"
                  onClick={() => handleSelectEmail(email.id)}
                  className={`w-full text-left p-4 transition-colors space-y-1 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/90 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {email.senderName}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">{email.time}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {email.subject}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {email.preview}
                    </p>
                    {chosen && (
                      <span
                        className={`text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 ${
                          correct
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {correct ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {correct ? 'Correct' : 'Missed'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Email Reader & Inspection Pane */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 leading-snug">
                  {activeEmail.subject}
                </h2>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {activeEmail.senderName}
                  </span>
                  <span className="font-mono break-all">&lt;{activeEmail.senderEmail}&gt;</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHeaders((prev) => !prev)}
                className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {showHeaders ? 'Hide Headers' : 'Inspect Headers'}
              </button>
            </div>

            {showHeaders && (
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs space-y-1 text-slate-700 dark:text-slate-300">
                <p>From: {activeEmail.senderName} &lt;{activeEmail.senderEmail}&gt;</p>
                {activeEmail.replyTo && <p>Reply-To: &lt;{activeEmail.replyTo}&gt;</p>}
                <p>Authentication-Results: {activeEmail.spfDmarc}</p>
              </div>
            )}
          </div>

          {/* Email Body */}
          <div className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {activeEmail.bodyParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            {activeEmail.linkLabel && activeEmail.linkRealUrl && (
              <div className="pt-1 space-y-2">
                <button
                  type="button"
                  onMouseEnter={() => setPreviewedLink(activeEmail.linkRealUrl!)}
                  onFocus={() => setPreviewedLink(activeEmail.linkRealUrl!)}
                  onClick={() => setPreviewedLink(activeEmail.linkRealUrl!)}
                  className="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400 underline underline-offset-2 font-medium text-left break-all cursor-pointer"
                >
                  <Link2 className="w-4 h-4 shrink-0" />
                  {activeEmail.linkLabel}
                </button>
                {previewedLink && (
                  <div className="rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-300 break-all">
                    Safe Link Preview (Not Opened): {previewedLink}
                  </div>
                )}
              </div>
            )}

            {activeEmail.attachmentName && (
              <div className="pt-1">
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-mono text-slate-800 dark:text-slate-200">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  Attachment: {activeEmail.attachmentName}
                </div>
              </div>
            )}
          </div>

          {/* Triage Action Bar & Feedback */}
          <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-4">
            {!activeDecision ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hover links or click &ldquo;Inspect Headers&rdquo; above, then classify this email:
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDecision('phishing')}
                    className="h-10 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Report Phishing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('safe')}
                    className="h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Mark Safe
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  {activeWasCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {activeWasCorrect ? 'Correct triage! ' : 'Missed call. '}
                    This email is {activeEmail.isPhishing ? 'Phishing' : 'Legitimate'}.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pl-1">
                  {activeEmail.clues.map((clue, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="font-mono text-sky-600 dark:text-sky-400">•</span>
                      <span>{clue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
