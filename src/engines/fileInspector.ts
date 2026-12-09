import type { RiskLevel } from '../types/security';

export interface FileFinding {
  id: string;
  title: string;
  severity: 'info' | 'warning' | 'danger';
  points: number;
  explanation: string;
}

export interface FileInspectionResult {
  fileName: string;
  fileSizeBytes: number;
  claimedExtension: string;
  claimedMime: string;
  detectedSignature: string;
  detectedCategory: string;
  magicHexPreview: string;
  sha256: string;
  sha1: string;
  riskScore: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  summary: string;
  findings: FileFinding[];
  recommendations: string[];
}

const EXECUTABLE_EXTS = new Set([
  'exe', 'dll', 'scr', 'com', 'msi', 'bat', 'cmd', 'ps1', 'vbs', 'vbe', 'js', 'jse',
  'wsf', 'hta', 'jar', 'apk', 'sh', 'dmg', 'pkg', 'lnk', 'pif', 'iso', 'img', 'reg',
]);

const MACRO_OFFICE_EXTS = new Set(['docm', 'xlsm', 'pptm', 'dotm', 'xltm', 'xlsb']);

const BENIGN_DOC_EXTS = new Set(['pdf', 'txt', 'csv', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'mp3', 'mp4', 'docx', 'xlsx', 'pptx']);

interface MagicMatch {
  signature: string;
  category: 'executable' | 'archive' | 'pdf' | 'image' | 'script' | 'text' | 'unknown';
  compatibleExts: string[];
}

function detectMagicBytes(bytes: Uint8Array): MagicMatch {
  const hex = (len: number) =>
    Array.from(bytes.slice(0, len))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ')
      .toUpperCase();

  if (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) {
    return {
      signature: 'Windows PE Executable (MZ header)',
      category: 'executable',
      compatibleExts: ['exe', 'dll', 'scr', 'sys', 'msi'],
    };
  }
  if (bytes.length >= 4 && bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) {
    return {
      signature: 'Linux/Unix ELF Binary (7F 45 4C 46)',
      category: 'executable',
      compatibleExts: ['elf', 'bin', 'so', 'out'],
    };
  }
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return {
      signature: 'PDF Document (%PDF-)',
      category: 'pdf',
      compatibleExts: ['pdf'],
    };
  }
  if (bytes.length >= 8 && hex(8) === '89 50 4E 47 0D 0A 1A 0A') {
    return {
      signature: 'PNG Image (89 50 4E 47)',
      category: 'image',
      compatibleExts: ['png'],
    };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {
      signature: 'JPEG Image (FF D8 FF)',
      category: 'image',
      compatibleExts: ['jpg', 'jpeg'],
    };
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return {
      signature: 'GIF Image (GIF8)',
      category: 'image',
      compatibleExts: ['gif'],
    };
  }
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    return {
      signature: 'ZIP / OpenXML Archive (PK 03 04)',
      category: 'archive',
      compatibleExts: ['zip', 'docx', 'xlsx', 'pptx', 'docm', 'xlsm', 'pptm', 'jar', 'apk', 'odt'],
    };
  }
  if (bytes.length >= 8 && hex(8) === 'D0 CF 11 E0 A1 B1 1A E1') {
    return {
      signature: 'Legacy Microsoft Office OLE2 Compound File',
      category: 'archive',
      compatibleExts: ['doc', 'xls', 'ppt', 'msi', 'msg'],
    };
  }
  if (bytes.length >= 2 && bytes[0] === 0x23 && bytes[1] === 0x21) {
    return {
      signature: 'Shell / Interpreted Script (#! Shebang)',
      category: 'script',
      compatibleExts: ['sh', 'py', 'rb', 'pl', 'bash'],
    };
  }

  // Check if mostly printable ASCII/UTF-8 text
  const sample = bytes.slice(0, Math.min(bytes.length, 256));
  let printable = 0;
  for (const b of sample) {
    if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13) printable += 1;
  }
  if (sample.length > 0 && printable / sample.length > 0.9) {
    return {
      signature: 'Plain Text / Markup / Script Source',
      category: 'text',
      compatibleExts: ['txt', 'csv', 'json', 'xml', 'html', 'htm', 'md', 'js', 'ts', 'ps1', 'bat', 'vbs', 'svg', 'eml'],
    };
  }

  return {
    signature: 'Unrecognized Binary Format',
    category: 'unknown',
    compatibleExts: [],
  };
}

async function computeDigestHex(algorithm: 'SHA-256' | 'SHA-1', buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await window.crypto.subtle.digest(algorithm, buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function inspectFileLocally(file: File): Promise<FileInspectionResult> {
  const MAX_HASH_BYTES = 50 * 1024 * 1024; // 50 MB client safety cap
  if (file.size > MAX_HASH_BYTES) {
    throw new Error('File exceeds the 50 MB local browser inspection limit.');
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const magic = detectMagicBytes(bytes);

  const [sha256, sha1] = await Promise.all([
    computeDigestHex('SHA-256', buffer),
    computeDigestHex('SHA-1', buffer),
  ]);

  const magicHexPreview = Array.from(bytes.slice(0, 12))
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');

  const name = file.name;
  const parts = name.split('.');
  const claimedExtension = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : 'none';
  const prevExtension = parts.length > 2 ? parts[parts.length - 2].toLowerCase() : null;

  const findings: FileFinding[] = [];
  let score = 0;

  const addFinding = (f: FileFinding) => {
    findings.push(f);
    score += f.points;
  };

  // 1. Right-to-Left Override (RLO U+202E) filename spoofing
  if (/[\u202A-\u202E\u2066-\u2069]/.test(name)) {
    addFinding({
      id: 'rlo-spoof',
      title: 'Unicode Right-to-Left Override (RLO) character detected in filename',
      severity: 'danger',
      points: 45,
      explanation:
        'Attackers insert invisible bidirectional Unicode characters (U+202E) to visually reverse filenames so an ".exe" appears as "fdp.exe" → "exe.pdf".',
    });
  }

  // 2. Double extension masquerading (e.g., invoice.pdf.exe)
  if (prevExtension && BENIGN_DOC_EXTS.has(prevExtension) && EXECUTABLE_EXTS.has(claimedExtension)) {
    addFinding({
      id: 'double-extension',
      title: `Double-extension masquerading (.${prevExtension}.${claimedExtension})`,
      severity: 'danger',
      points: 42,
      explanation: `This filename disguises an executable (.${claimedExtension}) behind a benign document extension (.${prevExtension}). Operating systems with hidden extensions show only the harmless prefix.`,
    });
  }

  // 3. Dangerous executable or script extension
  if (EXECUTABLE_EXTS.has(claimedExtension)) {
    addFinding({
      id: 'dangerous-extension',
      title: `High-risk executable or script extension (.${claimedExtension})`,
      severity: 'danger',
      points: 32,
      explanation: `Files ending in .${claimedExtension} can execute code directly on your operating system. Never run executables received from unsolicited emails or downloads.`,
    });
  }

  // 4. Macro-enabled Office file
  if (MACRO_OFFICE_EXTS.has(claimedExtension)) {
    addFinding({
      id: 'macro-office',
      title: `Macro-enabled Microsoft Office document (.${claimedExtension})`,
      severity: 'warning',
      points: 26,
      explanation:
        'Macro-enabled documents can embed VBA scripts that download malware when "Enable Content" is clicked.',
    });
  }

  // 5. Magic-byte vs Extension mismatch!
  if (
    claimedExtension !== 'none' &&
    magic.compatibleExts.length > 0 &&
    !magic.compatibleExts.includes(claimedExtension)
  ) {
    const isExecDisguised = magic.category === 'executable' || magic.category === 'script';
    addFinding({
      id: 'magic-mismatch',
      title: `File signature mismatch: claims ".${claimedExtension}" but binary header is ${magic.signature}`,
      severity: isExecDisguised ? 'danger' : 'warning',
      points: isExecDisguised ? 44 : 20,
      explanation: isExecDisguised
        ? 'The actual binary magic bytes inside this file belong to an executable or script even though the filename claims a different format — a classic malware disguise.'
        : 'The binary header bytes do not match the file extension. Verify the file origin before opening it.',
    });
  } else if (magic.category === 'executable' && !EXECUTABLE_EXTS.has(claimedExtension)) {
    addFinding({
      id: 'hidden-binary',
      title: `Executable binary header (${magic.signature}) found`,
      severity: 'danger',
      points: 35,
      explanation: 'Executable binary code was detected at the start of this file.',
    });
  } else {
    addFinding({
      id: 'signature-match',
      title: `Binary signature consistent (${magic.signature})`,
      severity: 'info',
      points: 0,
      explanation: 'The file header magic bytes align cleanly with its declared format.',
    });
  }

  // 6. Inspect small text files for suspicious script commands (PowerShell encodedCommand, eval, etc.)
  if (magic.category === 'text' && bytes.length > 0) {
    const textSnippet = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(0, 8192));
    if (/\b(powershell|cmd\.exe|-encodedcommand|invoke-expression|iex\s*\(|wscript\.shell|certutil\s+-urlcache)\b/i.test(textSnippet)) {
      addFinding({
        id: 'suspicious-script-payload',
        title: 'Suspicious command-execution keywords inside file content',
        severity: 'danger',
        points: 30,
        explanation:
          'Found shell or PowerShell execution primitives commonly used by downloader scripts and phishing payloads.',
      });
    }
  }

  score = Math.min(100, Math.max(0, score));

  let riskLevel: RiskLevel;
  let verdictLabel: string;
  let summary: string;

  if (score >= 65) {
    riskLevel = 'high';
    verdictLabel = 'High Risk — Suspicious or Disguised File';
    summary =
      'Multiple malware-delivery indicators (such as binary mismatch, double extension, or executable payload traits) were detected. Do not execute or open this file.';
  } else if (score >= 35) {
    riskLevel = 'suspicious';
    verdictLabel = 'Suspicious — Caution Required';
    summary =
      'This file type can execute scripts or macros, or its structure does not match expectations. Verify the SHA-256 hash against the official source before opening.';
  } else if (score >= 15) {
    riskLevel = 'low';
    verdictLabel = 'Low Risk — Minor Caution';
    summary = 'Minor structural warnings were noted. Confirm you expected this file from a trusted sender.';
  } else {
    riskLevel = 'safe';
    verdictLabel = 'No Structural Malware Disguise Found';
    summary =
      'File extension and binary magic bytes match cleanly with no executable spoofing signatures. You can compare the SHA-256 checksum below to confirm file integrity.';
  }

  const recommendations: string[] = [];
  if (score >= 35) {
    recommendations.push('Do not double-click or open this file. Delete it if received from an unexpected email or website.');
    recommendations.push('Search the SHA-256 hash below on a threat intelligence portal (such as VirusTotal) without uploading confidential files.');
  } else {
    recommendations.push('Compare the SHA-256 checksum with the publisher official release checksum to verify integrity.');
    recommendations.push('Keep your operating system and endpoint antivirus updated before opening files from external sources.');
  }

  return {
    fileName: name,
    fileSizeBytes: file.size,
    claimedExtension: claimedExtension === 'none' ? 'None' : `.${claimedExtension}`,
    claimedMime: file.type || 'Unknown',
    detectedSignature: magic.signature,
    detectedCategory: magic.category,
    magicHexPreview: magicHexPreview || 'Empty file',
    sha256,
    sha1,
    riskScore: score,
    riskLevel,
    verdictLabel,
    summary,
    findings,
    recommendations,
  };
}

export function createSimulatedTestFile(kind: 'disguised-exe' | 'macro-doc' | 'clean-png'): File {
  if (kind === 'disguised-exe') {
    // Real Windows PE "MZ" magic bytes disguised as Invoice_2026.pdf.exe
    const peHeader = new Uint8Array([
      0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00,
      0xff, 0xff, 0x00, 0x00, 0xb8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ]);
    return new File([peHeader], 'Invoice_Payment_2026.pdf.exe', { type: 'application/pdf' });
  }
  if (kind === 'macro-doc') {
    // Real ZIP/OpenXML PK 03 04 magic bytes with .docm macro extension
    const zipBytes = new Uint8Array([
      0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00, 0x08, 0x00, 0x00, 0x00,
      0x21, 0x00, 0x62, 0xee, 0x9d, 0x68, 0x5e, 0x01, 0x00, 0x00,
    ]);
    return new File([zipBytes], 'Urgent_Salary_Revision.docm', {
      type: 'application/vnd.ms-word.document.macroEnabled.12',
    });
  }
  // Authentic PNG magic bytes
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  ]);
  return new File([pngBytes], 'architecture_diagram.png', { type: 'image/png' });
}
