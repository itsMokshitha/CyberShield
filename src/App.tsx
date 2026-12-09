/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ClipboardCheck,
  Cloud,
  FileCheck2,
  FileSearch,
  Globe,
  GraduationCap,
  Home,
  Inbox,
  KeyRound,
  Link2,
  LogIn,
  LogOut,
  MailWarning,
  Menu,
  Moon,
  Network,
  QrCode,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { AwarenessTrainingModule } from './components/AwarenessTrainingModule';
import { CyberReadinessModule } from './components/CyberReadinessModule';
import { EmailHeaderModule } from './components/EmailHeaderModule';
import { FileInspectorModule } from './components/FileInspectorModule';
import { InboxSimulatorModule } from './components/InboxSimulatorModule';
import { IpCheckerModule } from './components/IpCheckerModule';
import { PasswordAnalyzerModule } from './components/PasswordAnalyzerModule';
import { PhishingDetectorModule } from './components/PhishingDetectorModule';
import { QrScannerModule } from './components/QrScannerModule';
import { ThreatDashboardModule } from './components/ThreatDashboardModule';
import { UrlScannerModule } from './components/UrlScannerModule';
import { WebsiteCheckerModule } from './components/WebsiteCheckerModule';
import { WebsiteHomeView } from './components/WebsiteHomeView';
import { useCloudSync } from './hooks/useCloudSync';
import type { ModuleId } from './types/security';

const STORAGE_THEME_KEY = 'cybershield_theme_v1';

interface NavItem {
  id: ModuleId;
  number: string;
  label: string;
  shortLabel: string;
  group: 'Core Scanners' | 'Intelligence & Checks' | 'Training & Readiness';
  icon: typeof Link2;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'url-scanner',
    number: '01',
    label: 'Intelligent URL Scanner',
    shortLabel: 'URL Scanner',
    group: 'Core Scanners',
    icon: Link2,
  },
  {
    id: 'password-analyzer',
    number: '02',
    label: 'Password Security Analyzer',
    shortLabel: 'Password Analyzer',
    group: 'Core Scanners',
    icon: KeyRound,
  },
  {
    id: 'phishing-detector',
    number: '03',
    label: 'Phishing Message Detector',
    shortLabel: 'Phishing Detector',
    group: 'Core Scanners',
    icon: MailWarning,
  },
  {
    id: 'qr-scanner',
    number: '09',
    label: 'QR Code Quishing Scanner',
    shortLabel: 'QR Code Scanner',
    group: 'Core Scanners',
    icon: QrCode,
  },
  {
    id: 'file-inspector',
    number: '10',
    label: 'File Hash & Hygiene Inspector',
    shortLabel: 'File Inspector',
    group: 'Core Scanners',
    icon: FileCheck2,
  },
  {
    id: 'threat-dashboard',
    number: '04',
    label: 'Threat Intelligence Dashboard',
    shortLabel: 'Threat Dashboard',
    group: 'Intelligence & Checks',
    icon: Activity,
  },
  {
    id: 'ip-checker',
    number: '05',
    label: 'IP Information Checker',
    shortLabel: 'IP Info Checker',
    group: 'Intelligence & Checks',
    icon: Network,
  },
  {
    id: 'website-checker',
    number: '06',
    label: 'Website Security Checker',
    shortLabel: 'Website Checker',
    group: 'Intelligence & Checks',
    icon: Globe,
  },
  {
    id: 'email-headers',
    number: '08',
    label: 'Email Header Forensics',
    shortLabel: 'Email Forensics',
    group: 'Intelligence & Checks',
    icon: FileSearch,
  },
  {
    id: 'awareness-training',
    number: '07',
    label: 'Cyber Awareness Training',
    shortLabel: 'Awareness Training',
    group: 'Training & Readiness',
    icon: GraduationCap,
  },
  {
    id: 'inbox-simulator',
    number: '11',
    label: 'Phishing Inbox Simulator',
    shortLabel: 'Inbox Simulator',
    group: 'Training & Readiness',
    icon: Inbox,
  },
  {
    id: 'cyber-readiness',
    number: '12',
    label: 'Cyber Readiness Scorecard',
    shortLabel: 'Readiness Audit',
    group: 'Training & Readiness',
    icon: ClipboardCheck,
  },
];

const NAV_GROUPS: NavItem['group'][] = [
  'Core Scanners',
  'Intelligence & Checks',
  'Training & Readiness',
];

export default function App() {
  const [viewMode, setViewMode] = useState<'website' | 'suite'>('website');
  const [activeModule, setActiveModule] = useState<ModuleId>('url-scanner');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [prefillUrl, setPrefillUrl] = useState<string | undefined>(undefined);
  const [prefillMessage, setPrefillMessage] = useState<string | undefined>(undefined);
  const [prefillWebsiteUrl, setPrefillWebsiteUrl] = useState<string | undefined>(undefined);
  const [prefillIp, setPrefillIp] = useState<string | undefined>(undefined);

  const cloud = useCloudSync();

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const jumpToUrlScanner = useCallback((url: string) => {
    setPrefillUrl(url);
    setActiveModule('url-scanner');
    setViewMode('suite');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const jumpToPhishingDetector = useCallback((message: string) => {
    setPrefillMessage(message);
    setActiveModule('phishing-detector');
    setViewMode('suite');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const jumpToWebsiteChecker = useCallback((url: string) => {
    setPrefillWebsiteUrl(url);
    setActiveModule('website-checker');
    setViewMode('suite');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const jumpToIpChecker = useCallback((ip: string) => {
    setPrefillIp(ip);
    setActiveModule('ip-checker');
    setViewMode('suite');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const currentNavItem = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleSelectModule = useCallback((id: ModuleId) => {
    setActiveModule(id);
    setViewMode('suite');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const handleOpenWebsiteHome = useCallback(() => {
    setViewMode('website');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  if (viewMode === 'website') {
    return (
      <WebsiteHomeView
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenModule={handleSelectModule}
        onQuickScanUrl={jumpToUrlScanner}
        totalScansCount={cloud.sessionEvents.length}
        isSignedIn={Boolean(cloud.user)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenWebsiteHome}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
            title="Return to CyberShield AI Website Home"
          >
            <span className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </span>
            <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-slate-50">
              CyberShield AI
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Security Modules">
          {NAV_GROUPS.map((group) => (
            <div key={group} className="space-y-0.5">
              <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                {group}
              </p>
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-sky-600/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate flex-1 text-left">{item.shortLabel}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-60">{item.number}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Account & Cloud Sync Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          {cloud.user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {cloud.user.photoURL ? (
                  <img
                    src={cloud.user.photoURL}
                    alt={cloud.user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 shrink-0 object-cover"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {(cloud.user.displayName || cloud.user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {cloud.user.displayName || 'Signed In'}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <Cloud className="w-3 h-3" />
                    Cloud Sync Active
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={cloud.handleSignOut}
                className="w-full h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                disabled={cloud.authBusy}
                onClick={cloud.handleSignIn}
                className="w-full h-9 px-3 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {cloud.authBusy ? 'Signing In...' : 'Sign in with Google'}
              </button>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Optional Cloud Sync for scans, quiz scores &amp; readiness audit. Passwords stay local.
              </p>
            </div>
          )}

          {cloud.authError && (
            <p className="text-[11px] text-red-600 dark:text-red-400 leading-snug">
              {cloud.authError}
            </p>
          )}
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb Left, Controls Right */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={handleOpenWebsiteHome}
                className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                Home
              </button>
              <span className="text-slate-400 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentNavItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() =>
                handleSelectModule(activeModule === 'url-scanner' ? 'cyber-readiness' : 'url-scanner')
              }
              className="h-9 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeModule === 'url-scanner' ? 'Cyber Readiness' : 'New URL Scan'}
            </button>
          </div>
        </header>

        {/* Active Module Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8">
          {activeModule === 'url-scanner' && (
            <UrlScannerModule
              initialUrl={prefillUrl}
              onScanRecorded={cloud.recordScan}
              onOpenWebsiteChecker={jumpToWebsiteChecker}
            />
          )}
          {activeModule === 'password-analyzer' && <PasswordAnalyzerModule />}
          {activeModule === 'phishing-detector' && (
            <PhishingDetectorModule
              initialMessage={prefillMessage}
              onScanRecorded={cloud.recordScan}
              onInspectUrl={jumpToUrlScanner}
            />
          )}
          {activeModule === 'threat-dashboard' && (
            <ThreatDashboardModule
              sessionEvents={cloud.sessionEvents}
              onClearHistory={cloud.clearHistory}
              onInspectUrl={jumpToUrlScanner}
              onInspectMessage={jumpToPhishingDetector}
            />
          )}
          {activeModule === 'ip-checker' && (
            <IpCheckerModule initialIp={prefillIp} onScanRecorded={cloud.recordScan} />
          )}
          {activeModule === 'website-checker' && (
            <WebsiteCheckerModule
              initialUrl={prefillWebsiteUrl}
              onScanRecorded={cloud.recordScan}
            />
          )}
          {activeModule === 'email-headers' && (
            <EmailHeaderModule
              onScanRecorded={cloud.recordScan}
              onInspectIp={jumpToIpChecker}
            />
          )}
          {activeModule === 'qr-scanner' && (
            <QrScannerModule
              onScanRecorded={cloud.recordScan}
              onInspectUrl={jumpToUrlScanner}
              onOpenWebsiteChecker={jumpToWebsiteChecker}
            />
          )}
          {activeModule === 'file-inspector' && (
            <FileInspectorModule onScanRecorded={cloud.recordScan} />
          )}
          {activeModule === 'awareness-training' && (
            <AwarenessTrainingModule
              bestScore={cloud.quizBestScore}
              onBestScoreUpdate={cloud.updateQuizBestScore}
            />
          )}
          {activeModule === 'inbox-simulator' && (
            <InboxSimulatorModule
              bestScore={cloud.inboxBestScore}
              onBestScoreUpdate={cloud.updateInboxBestScore}
            />
          )}
          {activeModule === 'cyber-readiness' && (
            <CyberReadinessModule
              completedIds={cloud.completedChecklistIds}
              isCloudSynced={cloud.isCloudSynced}
              onToggleItem={cloud.toggleChecklistItem}
              onResetChecklist={cloud.resetChecklist}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>CyberShield AI — Intelligent Phishing Detection &amp; Cyber Threat Awareness Platform</span>
            <span>All 12 Security Modules Active · Educational &amp; Authorized Passive Checks</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
