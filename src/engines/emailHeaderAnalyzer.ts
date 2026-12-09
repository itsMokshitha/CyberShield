import type { RiskLevel } from '../types/security';

export type AuthVerdict = 'pass' | 'fail' | 'softfail' | 'neutral' | 'none' | 'error';

export interface EmailAuthCheck {
  protocol: 'SPF' | 'DKIM' | 'DMARC';
  verdict: AuthVerdict;
  detail: string;
}

export interface EmailRelayHop {
  hopNumber: number;
  fromHost: string;
  byHost: string;
  ipAddress: string | null;
  protocol: string | null;
  encrypted: boolean;
  timestampRaw: string | null;
  delaySeconds: number | null;
}

export interface EmailHeaderFinding {
  id: string;
  title: string;
  severity: 'info' | 'warning' | 'danger';
  points: number;
  explanation: string;
}

export interface EmailHeaderAnalysisResult {
  riskScore: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  summary: string;
  identity: {
    fromRaw: string | null;
    fromEmail: string | null;
    fromDomain: string | null;
    replyToRaw: string | null;
    replyToEmail: string | null;
    replyToDomain: string | null;
    returnPathRaw: string | null;
    returnPathEmail: string | null;
    returnPathDomain: string | null;
    toRaw: string | null;
    subject: string | null;
    date: string | null;
    messageId: string | null;
    replyToMismatch: boolean;
    returnPathMismatch: boolean;
  };
  authChecks: EmailAuthCheck[];
  hops: EmailRelayHop[];
  originatingIp: string | null;
  findings: EmailHeaderFinding[];
  recommendations: string[];
}

function unfoldHeaders(raw: string): Array<{ name: string; value: string }> {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const unfolded: string[] = [];

  for (const line of lines) {
    if (!line.trim()) {
      // Stop if blank line separates headers from email body (only after headers started)
      if (unfolded.length > 0) break;
      continue;
    }
    if (/^[ \t]+/.test(line) && unfolded.length > 0) {
      unfolded[unfolded.length - 1] += ' ' + line.trim();
    } else {
      unfolded.push(line);
    }
  }

  const parsed: Array<{ name: string; value: string }> = [];
  for (const entry of unfolded) {
    const colonIdx = entry.indexOf(':');
    if (colonIdx <= 0) continue;
    const name = entry.slice(0, colonIdx).trim().toLowerCase();
    const value = entry.slice(colonIdx + 1).trim();
    if (name && value) {
      parsed.push({ name, value });
    }
  }
  return parsed;
}

function extractEmail(headerVal: string | null): string | null {
  if (!headerVal) return null;
  const angleMatch = headerVal.match(/<([^<>\s@]+@[^<>\s@]+)>/);
  if (angleMatch) return angleMatch[1].toLowerCase();
  const bareMatch = headerVal.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  return bareMatch ? bareMatch[1].toLowerCase() : null;
}

function extractDomain(email: string | null): string | null {
  if (!email) return null;
  const atIdx = email.lastIndexOf('@');
  if (atIdx < 0) return null;
  return email.slice(atIdx + 1).toLowerCase();
}

function getBaseDomain(domain: string | null): string | null {
  if (!domain) return null;
  const parts = domain.split('.').filter(Boolean);
  if (parts.length <= 2) return domain;
  return `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
}

function parseVerdictToken(token: string | undefined): AuthVerdict {
  if (!token) return 'none';
  const t = token.toLowerCase();
  if (t === 'pass') return 'pass';
  if (t === 'fail' || t === 'hardfail' || t === 'permerror') return 'fail';
  if (t === 'softfail') return 'softfail';
  if (t === 'neutral') return 'neutral';
  if (t === 'temperror') return 'error';
  return 'none';
}

function extractIpFromReceived(val: string): string | null {
  // Match bracketed IPv4 first (e.g., [203.0.113.45])
  const bracketV4 = val.match(/\[(\d{1,3}(?:\.\d{1,3}){3})\]/);
  if (bracketV4) return bracketV4[1];
  // Match IPv6 in brackets (e.g., [IPv6:2607:...] or [2607:...])
  const bracketV6 = val.match(/\[(?:IPv6:)?([0-9a-fA-F:]{3,})\]/);
  if (bracketV6 && bracketV6[1].includes(':')) return bracketV6[1];
  // Match parenthesized bare IPv4
  const parenV4 = val.match(/\(\s*(\d{1,3}(?:\.\d{1,3}){3})\s*\)/);
  if (parenV4) return parenV4[1];
  return null;
}

function parseReceivedHops(receivedHeaders: string[]): EmailRelayHop[] {
  // Received headers appear newest-first (top to bottom); reverse to trace sender -> recipient
  const chronological = [...receivedHeaders].reverse();
  const hops: EmailRelayHop[] = [];
  let prevTimestampMs: number | null = null;

  chronological.forEach((raw, idx) => {
    const fromMatch = raw.match(/\bfrom\s+([^\s(;]+)/i);
    const byMatch = raw.match(/\bby\s+([^\s(;]+)/i);
    const withMatch = raw.match(/\bwith\s+([A-Za-z0-9_-]+)/i);
    const ipAddress = extractIpFromReceived(raw);

    const semiIdx = raw.lastIndexOf(';');
    const timestampRaw = semiIdx >= 0 ? raw.slice(semiIdx + 1).trim() : null;
    const parsedTime = timestampRaw ? Date.parse(timestampRaw) : Number.NaN;
    const currentMs = Number.isNaN(parsedTime) ? null : parsedTime;

    let delaySeconds: number | null = null;
    if (prevTimestampMs !== null && currentMs !== null) {
      delaySeconds = Math.max(0, Math.round((currentMs - prevTimestampMs) / 1000));
    }
    if (currentMs !== null) {
      prevTimestampMs = currentMs;
    }

    const protocol = withMatch ? withMatch[1].toUpperCase() : null;
    const encrypted = Boolean(
      (protocol && /ESMTPS|TLS|HTTPS/i.test(protocol)) ||
        /\bTLSv1\.[23]\b|\busing\s+TLS\b|\bcipher=/i.test(raw)
    );

    hops.push({
      hopNumber: idx + 1,
      fromHost: fromMatch ? fromMatch[1] : 'Originating Client',
      byHost: byMatch ? byMatch[1] : 'Unknown Relay',
      ipAddress,
      protocol,
      encrypted,
      timestampRaw,
      delaySeconds,
    });
  });

  return hops;
}

export function analyzeEmailHeaders(rawInput: string): EmailHeaderAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste raw email headers (e.g., From, Return-Path, Received, Authentication-Results) to analyze.');
  }

  const headers = unfoldHeaders(trimmed);
  if (headers.length === 0) {
    throw new Error('No valid RFC 5322 email headers found. Paste lines formatted as "Header-Name: value".');
  }

  const getFirst = (name: string): string | null =>
    headers.find((h) => h.name === name)?.value ?? null;
  const getAll = (name: string): string[] =>
    headers.filter((h) => h.name === name).map((h) => h.value);

  const fromRaw = getFirst('from');
  const replyToRaw = getFirst('reply-to');
  const returnPathRaw = getFirst('return-path');
  const toRaw = getFirst('to');
  const subject = getFirst('subject');
  const date = getFirst('date');
  const messageId = getFirst('message-id');

  const fromEmail = extractEmail(fromRaw);
  const replyToEmail = extractEmail(replyToRaw);
  const returnPathEmail = extractEmail(returnPathRaw);

  const fromDomain = extractDomain(fromEmail);
  const replyToDomain = extractDomain(replyToEmail);
  const returnPathDomain = extractDomain(returnPathEmail);

  const fromBase = getBaseDomain(fromDomain);
  const replyToBase = getBaseDomain(replyToDomain);
  const returnPathBase = getBaseDomain(returnPathDomain);

  const replyToMismatch = Boolean(fromBase && replyToBase && fromBase !== replyToBase);
  const returnPathMismatch = Boolean(fromBase && returnPathBase && fromBase !== returnPathBase);

  // Parse SPF, DKIM, DMARC verdicts
  const authResultsCombined = getAll('authentication-results').join(' ; ');
  const receivedSpfCombined = getAll('received-spf').join(' ; ');
  const hasDkimSigHeader = getAll('dkim-signature').length > 0;

  const spfAuthMatch =
    authResultsCombined.match(/\bspf=(pass|fail|softfail|neutral|none|temperror|permerror)\b/i) ||
    receivedSpfCombined.match(/^\s*(pass|fail|softfail|neutral|none|temperror|permerror)\b/i);
  const dkimAuthMatch = authResultsCombined.match(
    /\bdkim=(pass|fail|neutral|none|temperror|permerror)\b/i
  );
  const dmarcAuthMatch = authResultsCombined.match(
    /\bdmarc=(pass|fail|bestguesspass|none|temperror|permerror)\b/i
  );

  const spfVerdict = parseVerdictToken(spfAuthMatch?.[1]);
  const dkimVerdict = parseVerdictToken(dkimAuthMatch?.[1]);
  const dmarcRawToken = dmarcAuthMatch?.[1]?.toLowerCase();
  const dmarcVerdict: AuthVerdict =
    dmarcRawToken === 'bestguesspass' ? 'pass' : parseVerdictToken(dmarcRawToken);

  const authChecks: EmailAuthCheck[] = [
    {
      protocol: 'SPF',
      verdict: spfVerdict,
      detail:
        spfVerdict === 'pass'
          ? 'Sending server IP is authorized by the sender domain DNS SPF policy.'
          : spfVerdict === 'fail'
            ? 'Sending server IP is NOT authorized by the domain SPF policy — strong spoofing indicator.'
            : spfVerdict === 'softfail'
              ? 'Sending IP is not explicitly authorized (softfail); treat with heightened scrutiny.'
              : 'No SPF verification verdict was present in the pasted headers.',
    },
    {
      protocol: 'DKIM',
      verdict: dkimVerdict,
      detail:
        dkimVerdict === 'pass'
          ? 'Cryptographic DKIM signature verified — message headers and body were not tampered with in transit.'
          : dkimVerdict === 'fail'
            ? 'DKIM cryptographic signature failed validation — email may have been forged or altered.'
            : hasDkimSigHeader
              ? 'A DKIM-Signature header is present, though no receiving Authentication-Results verdict was pasted.'
              : 'No DKIM signature verification found.',
    },
    {
      protocol: 'DMARC',
      verdict: dmarcVerdict,
      detail:
        dmarcVerdict === 'pass'
          ? 'DMARC alignment passed — authenticated domain aligns with the visible "From" address.'
          : dmarcVerdict === 'fail'
            ? 'DMARC policy alignment failed — visible "From" domain does not align with verified sending infrastructure.'
            : 'No DMARC evaluation result found in the pasted headers.',
    },
  ];

  const hops = parseReceivedHops(getAll('received'));
  const originatingIp =
    hops.find((h) => h.ipAddress)?.ipAddress ||
    extractIpFromReceived(getFirst('x-originating-ip') || '') ||
    null;

  const findings: EmailHeaderFinding[] = [];
  let score = 0;

  const addFinding = (f: EmailHeaderFinding) => {
    findings.push(f);
    score += f.points;
  };

  // Authentication scoring
  if (spfVerdict === 'fail') {
    addFinding({
      id: 'spf-fail',
      title: 'SPF authentication failed',
      severity: 'danger',
      points: 30,
      explanation:
        'The originating mail server is not authorized to send mail on behalf of the claimed domain according to DNS SPF records.',
    });
  } else if (spfVerdict === 'softfail') {
    addFinding({
      id: 'spf-softfail',
      title: 'SPF returned softfail',
      severity: 'warning',
      points: 16,
      explanation:
        'SPF softfail means the sender IP is not listed in the domain authorized senders. Spammers often exploit weak SPF configurations.',
    });
  } else if (spfVerdict === 'pass') {
    addFinding({
      id: 'spf-pass',
      title: 'SPF verification passed',
      severity: 'info',
      points: 0,
      explanation: 'The sending IP address matches the domain published SPF record.',
    });
  }

  if (dkimVerdict === 'fail') {
    addFinding({
      id: 'dkim-fail',
      title: 'DKIM cryptographic signature failed',
      severity: 'danger',
      points: 28,
      explanation:
        'A failed DKIM signature indicates the message was either altered in transit or cryptographically invalid.',
    });
  } else if (dkimVerdict === 'pass') {
    addFinding({
      id: 'dkim-pass',
      title: 'DKIM signature verified',
      severity: 'info',
      points: 0,
      explanation: 'The domain cryptographic signature validated cleanly.',
    });
  }

  if (dmarcVerdict === 'fail') {
    addFinding({
      id: 'dmarc-fail',
      title: 'DMARC domain alignment failed',
      severity: 'danger',
      points: 30,
      explanation:
        'DMARC ensures the visible "From" address aligns with SPF/DKIM. A DMARC failure is one of the strongest signals of email spoofing.',
    });
  } else if (dmarcVerdict === 'pass') {
    addFinding({
      id: 'dmarc-pass',
      title: 'DMARC alignment passed',
      severity: 'info',
      points: 0,
      explanation: 'The visible "From" domain aligns with authenticated SPF/DKIM checks.',
    });
  }

  if (spfVerdict === 'none' && dkimVerdict === 'none' && dmarcVerdict === 'none') {
    addFinding({
      id: 'no-auth-headers',
      title: 'Missing Authentication-Results headers',
      severity: 'warning',
      points: 14,
      explanation:
        'No SPF, DKIM, or DMARC results were included. Include the full "Show Original / View Source" header block for complete verification.',
    });
  }

  // Reply-To mismatch
  if (replyToMismatch) {
    addFinding({
      id: 'reply-to-mismatch',
      title: `Reply-To domain (${replyToDomain}) differs from From domain (${fromDomain})`,
      severity: 'danger',
      points: 26,
      explanation:
        'Attackers spoof a trusted executive or bank in "From" while setting "Reply-To" to an external mailbox they control so victim replies go straight to them.',
    });
  }

  // Return-Path mismatch
  if (returnPathMismatch) {
    addFinding({
      id: 'return-path-mismatch',
      title: `Return-Path (${returnPathDomain}) does not match From (${fromDomain})`,
      severity: 'warning',
      points: 18,
      explanation:
        'The bounce envelope sender (Return-Path) uses a different domain than the visible From header. While legitimate marketing relays do this occasionally, paired with failed auth it strongly signals spoofing.',
    });
  }

  // Display name impersonation check (e.g., "CEO / Bank Security <random@gmail.com>")
  if (fromRaw && fromDomain) {
    const freeMail = /^(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com|proton\.me|yandex\.com|mail\.ru)$/i.test(
      fromDomain
    );
    const corporateTitle = /\b(ceo|cfo|bank|security|support|helpdesk|paypal|microsoft|apple|irs|hr department|billing)\b/i.test(
      fromRaw
    );
    if (freeMail && corporateTitle) {
      addFinding({
        id: 'display-name-freemail',
        title: `Corporate/authority display name sent from free webmail (${fromDomain})`,
        severity: 'danger',
        points: 24,
        explanation:
          'Business Email Compromise (BEC) attackers frequently set an executive or bank display name while sending from an unrelated free webmail account.',
      });
    }
  }

  // Message-ID domain check
  if (messageId && fromBase) {
    const midDomain = extractDomain(extractEmail(messageId));
    const midBase = getBaseDomain(midDomain);
    if (midBase && midBase !== fromBase && !/google|outlook|amazonses|sendgrid|mailgun|protection\.outlook/i.test(midBase)) {
      addFinding({
        id: 'message-id-mismatch',
        title: `Message-ID origin (${midDomain}) differs from sender domain`,
        severity: 'warning',
        points: 10,
        explanation:
          'The mail server that generated this Message-ID does not match the claimed sender domain or a recognized enterprise mail relay.',
      });
    }
  }

  // Unencrypted SMTP hops
  const unencryptedHops = hops.filter((h) => !h.encrypted && h.protocol !== null);
  if (unencryptedHops.length > 0) {
    addFinding({
      id: 'unencrypted-relay',
      title: `${unencryptedHops.length} unencrypted SMTP relay hop(s) detected`,
      severity: 'warning',
      points: 10,
      explanation:
        'At least one mail hop transferred this message over plain SMTP without TLS encryption (ESMTPS), exposing it to interception or indicating rogue relay infrastructure.',
    });
  }

  // Suspiciously long relay delay
  const longDelayHop = hops.find((h) => h.delaySeconds !== null && h.delaySeconds > 600);
  if (longDelayHop) {
    addFinding({
      id: 'relay-delay',
      title: `Unusual delivery delay (${longDelayHop.delaySeconds}s) at Hop ${longDelayHop.hopNumber}`,
      severity: 'warning',
      points: 8,
      explanation:
        'Large time gaps between hops can indicate greylisting, spam-queue throttling, or forged client timestamps.',
    });
  }

  score = Math.min(100, Math.max(0, score));

  let riskLevel: RiskLevel;
  let verdictLabel: string;
  let summary: string;

  if (score >= 65) {
    riskLevel = 'high';
    verdictLabel = 'High Spoofing Risk — Likely Forged Email';
    summary =
      'Multiple critical email authentication or sender-identity anomalies were found. Do not trust the visible sender name, reply to this email, or click embedded links.';
  } else if (score >= 35) {
    riskLevel = 'suspicious';
    verdictLabel = 'Suspicious Header Indicators';
    summary =
      'Sender domains or delivery relays show inconsistencies commonly associated with spoofed or impersonated emails. Verify the sender out-of-band.';
  } else if (score >= 15) {
    riskLevel = 'low';
    verdictLabel = 'Minor Cautionary Signals';
    summary =
      'Minor routing or header gaps were detected without clear spoofing proof. Double-check the full sender address before acting on sensitive requests.';
  } else {
    riskLevel = 'safe';
    verdictLabel = 'Verified & Consistent Email Headers';
    summary =
      'Authentication checks and sender identities align cleanly across the inspected header trace.';
  }

  const recommendations: string[] = [];
  if (score >= 35) {
    recommendations.push(
      'Do not reply directly to this message — if Reply-To was manipulated, your response goes directly to the attacker.'
    );
    recommendations.push(
      'Verify any urgent request by contacting the sender via an independently known phone number or internal chat.'
    );
  }
  if (originatingIp) {
    recommendations.push(
      `Inspect the originating IP (${originatingIp}) in Module 5 (IP Info Checker) to verify whether it belongs to the claimed organization.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      'SPF, DKIM, and DMARC alignment look healthy, though compromised legitimate accounts can still pass authentication — always verify unusual payment or credential requests.'
    );
  }

  return {
    riskScore: score,
    riskLevel,
    verdictLabel,
    summary,
    identity: {
      fromRaw,
      fromEmail,
      fromDomain,
      replyToRaw,
      replyToEmail,
      replyToDomain,
      returnPathRaw,
      returnPathEmail,
      returnPathDomain,
      toRaw,
      subject,
      date,
      messageId,
      replyToMismatch,
      returnPathMismatch,
    },
    authChecks,
    hops,
    originatingIp,
    findings,
    recommendations,
  };
}
