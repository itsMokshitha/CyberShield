import type { MessageMatch, MessageScanResult, RiskLevel } from '../types/security';
import { analyzeUrl } from './urlAnalyzer';

interface PatternRule {
  regex: RegExp;
  category: MessageMatch['category'];
  points: number;
  reason: string;
}

const PATTERN_RULES: PatternRule[] = [
  // Urgency & Fear
  {
    regex: /\b(immediately|urgent|urgently|act now|within 24 hours|within 12 hours|final warning|final notice|last chance|action required|expires today|expiring soon)\b/gi,
    category: 'urgency',
    points: 14,
    reason: 'Creates artificial time pressure to force quick action before you verify the sender.',
  },
  {
    regex: /\b(account (?:has been |will be |is )?(?:suspended|locked|restricted|terminated|closed|compromised|deactivated)|unauthorized (?:login|access|transaction|activity)|suspicious activity detected)\b/gi,
    category: 'urgency',
    points: 18,
    reason: 'Uses fear of account lockouts or fraudulent charges to provoke panic clicking.',
  },
  {
    regex: /\b(legal action|arrest warrant|penalty|fine will be charged|failure to comply|avoid suspension)\b/gi,
    category: 'urgency',
    points: 18,
    reason: 'Threatens severe consequences to intimidate the recipient into compliance.',
  },

  // Fake Rewards & Financial Lures
  {
    regex: /\b(you (?:have )?won|congratulations[! ]|winner|selected as a winner|claim your (?:prize|reward|bonus|gift|refund)|free gift card|unclaimed (?:funds|refund|reward)|cash prize|lottery)\b/gi,
    category: 'reward',
    points: 20,
    reason: 'Unexpected prizes, refunds, or gift cards are classic bait in advance-fee and credential scams.',
  },
  {
    regex: /\b(100% free|guaranteed return|double your money|risk-free investment|exclusive airdrop|claim now)\b/gi,
    category: 'reward',
    points: 16,
    reason: 'Too-good-to-be-true financial promises strongly indicate fraudulent lures.',
  },

  // Credential & Financial Harvesting
  {
    regex: /\b(verify your (?:account|identity|password|details|card|kyc)|confirm your (?:password|pin|otp|identity|banking)|enter your (?:password|otp|cvv|pin|ssn)|reset your password here|update your (?:billing|payment|bank) (?:info|information|details))\b/gi,
    category: 'credential',
    points: 22,
    reason: 'Requests sensitive credentials, OTP codes, or payment data via an unsolicited message.',
  },
  {
    regex: /\b(wire transfer|send gift cards|apple gift card|google play card|bitcoin|crypto wallet|keep this confidential|do not tell anyone|bypass approval)\b/gi,
    category: 'credential',
    points: 22,
    reason: 'Requests irreversible payment methods or secrecy — a primary signature of Business Email Compromise (BEC).',
  },
  {
    regex: /\b(share the otp|one[- ]time password|cvv|card number|social security|aadhaar|pan number|bank pin)\b/gi,
    category: 'credential',
    points: 24,
    reason: 'Legitimate banks and support teams will never ask you to share an OTP, PIN, or CVV.',
  },

  // Authority Impersonation
  {
    regex: /\b(dear (?:valued )?(?:customer|user|member|client|account holder)|security department|fraud department|it helpdesk|tax authority|irs|customs clearance|ceo|chief executive)\b/gi,
    category: 'authority',
    points: 10,
    reason: 'Generic greetings or claimed authority figures are used to borrow trust without personalizing accurately.',
  },
  {
    regex: /\b(click (?:the link )?below|click here to verify|tap here|login below|log in immediately|open the attached invoice)\b/gi,
    category: 'anomaly',
    points: 12,
    reason: 'Direct call-to-action pushing you toward an embedded link or attachment instead of logging in independently.',
  },
];

const URL_EXTRACT_REGEX = /\bhttps?:\/\/[^\s<>"')\]]+|\bwww\.[^\s<>"')\]]+/gi;

export function analyzePhishingMessage(rawText: string): MessageScanResult {
  const text = rawText.trim();
  if (!text) {
    throw new Error('Paste an email or SMS message to run phishing analysis.');
  }

  const rawMatches: MessageMatch[] = [];

  for (const rule of PATTERN_RULES) {
    rule.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.regex.exec(text)) !== null) {
      rawMatches.push({
        start: m.index,
        end: m.index + m[0].length,
        text: m[0],
        category: rule.category,
        reason: rule.reason,
        points: rule.points,
      });
    }
  }

  // Extract URLs and run Module 1 URL Scanner on each
  const extractedUrls = [];
  const seenUrls = new Set<string>();
  URL_EXTRACT_REGEX.lastIndex = 0;
  let urlMatch: RegExpExecArray | null;
  while ((urlMatch = URL_EXTRACT_REGEX.exec(text)) !== null) {
    const cleanUrl = urlMatch[0].replace(/[.,;!?]+$/, '');
    if (!seenUrls.has(cleanUrl)) {
      seenUrls.add(cleanUrl);
      try {
        const urlReport = analyzeUrl(cleanUrl);
        extractedUrls.push(urlReport);
        const urlPoints = urlReport.riskScore >= 45 ? 26 : urlReport.riskScore >= 20 ? 14 : 6;
        rawMatches.push({
          start: urlMatch.index,
          end: urlMatch.index + cleanUrl.length,
          text: cleanUrl,
          category: 'link',
          reason:
            urlReport.riskScore >= 45
              ? `High-risk embedded link (URL Risk Score: ${urlReport.riskScore}/100 — ${urlReport.verdictLabel}).`
              : `Embedded link detected (URL Risk Score: ${urlReport.riskScore}/100). Verify the domain before clicking.`,
          points: urlPoints,
        });
      } catch {
        // Ignore unparseable fragment
      }
    }
  }

  // Sort & deduplicate overlapping spans (keep higher point match on overlap)
  rawMatches.sort((a, b) => a.start - b.start || b.points - a.points);
  const matches: MessageMatch[] = [];
  for (const candidate of rawMatches) {
    const last = matches[matches.length - 1];
    if (!last || candidate.start >= last.end) {
      matches.push(candidate);
    } else if (candidate.points > last.points) {
      matches[matches.length - 1] = candidate;
    }
  }

  const categoryCounts: Record<MessageMatch['category'], number> = {
    urgency: 0,
    reward: 0,
    credential: 0,
    authority: 0,
    link: 0,
    anomaly: 0,
  };

  let score = 0;
  const seenReasons = new Set<string>();
  const explanations: MessageScanResult['explanations'] = [];

  for (const m of matches) {
    categoryCounts[m.category] += 1;
    // Diminishing returns for repeated matches of the exact same category
    const weight = categoryCounts[m.category] === 1 ? m.points : Math.round(m.points * 0.45);
    score += weight;

    if (!seenReasons.has(m.reason)) {
      seenReasons.add(m.reason);
      explanations.push({
        title: `Matched "${m.text}"`,
        category: m.category,
        severity: m.points >= 18 ? 'danger' : 'warning',
        detail: m.reason,
      });
    }
  }

  // Tone anomaly: excessive ALL CAPS shouting or exclamation marks
  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations >= 3) {
    score += 8;
    explanations.push({
      title: `Excessive exclamation marks (${exclamations})`,
      category: 'anomaly',
      severity: 'warning',
      detail: 'Overly dramatic punctuation is uncommon in authentic bank or corporate communications.',
    });
  }

  const maxUrlScore = extractedUrls.reduce((acc, u) => Math.max(acc, u.riskScore), 0);
  if (maxUrlScore >= 65) {
    score = Math.max(score, Math.min(95, maxUrlScore + 15));
  }

  score = Math.min(100, Math.max(0, score));

  let riskLevel: RiskLevel;
  if (score >= 70) riskLevel = 'high';
  else if (score >= 45) riskLevel = 'suspicious';
  else if (score >= 20) riskLevel = 'low';
  else riskLevel = 'safe';

  let attackType = 'Low-Risk Communication';
  if (score >= 45) {
    if (categoryCounts.reward > 0) {
      attackType = 'Fake Reward / Advance-Fee Scam';
    } else if (categoryCounts.credential > 0 && /wire transfer|gift card|ceo|confidential/i.test(text)) {
      attackType = 'Business Email Compromise (BEC)';
    } else if (extractedUrls.length > 0 && text.length < 320) {
      attackType = 'Smishing (SMS Phishing) / Malicious Link';
    } else if (categoryCounts.credential > 0 || categoryCounts.link > 0) {
      attackType = 'Credential Phishing Attack';
    } else {
      attackType = 'Social Engineering / Urgency Lure';
    }
  }

  const summary =
    score >= 70
      ? `High-confidence phishing indicators detected (${matches.length} flagged signals). This message exhibits classic social engineering tactics designed to steal credentials or money.`
      : score >= 45
        ? `Suspicious messaging patterns found (${matches.length} signals). Do not click links or reply until independently verified.`
        : score >= 20
          ? 'A small number of cautionary phrases were found. Double-check the sender address and context before acting.'
          : 'No strong phishing triggers were identified in this message. Continue verifying unfamiliar senders as good practice.';

  const recommendations: string[] = [];
  if (score >= 45) {
    recommendations.push('Do not click any links, download attachments, or reply with OTPs, passwords, or payment details.');
    recommendations.push('Contact the organization directly using the official phone number on the back of your card or their verified website.');
    recommendations.push('Mark the message as spam/phishing and delete it.');
  } else {
    recommendations.push('Inspect the full sender email address (not just the display name) for subtle domain misspellings.');
    recommendations.push('Hover over links to preview the destination URL before clicking.');
  }

  return {
    riskScore: score,
    riskLevel,
    attackType,
    summary,
    matches,
    extractedUrls,
    categoryCounts,
    explanations,
    recommendations,
  };
}
