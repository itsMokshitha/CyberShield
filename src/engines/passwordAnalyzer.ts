import type { PasswordAnalysisResult, PasswordIssue } from '../types/security';

const COMMON_PASSWORDS = new Set([
  '123456', '12345678', '123456789', '1234567890', 'password', 'password1', 'password123',
  'qwerty', 'qwerty123', 'abc123', '111111', '000000', 'admin', 'admin123', 'welcome',
  'welcome1', 'letmein', 'iloveyou', 'monkey', 'dragon', 'sunshine', 'princess', 'football',
  'baseball', 'shadow', 'master', 'michael', 'superman', 'trustno1', 'passw0rd', 'p@ssword',
  'p@ssw0rd', 'qwertyuiop', '1q2w3e4r', 'zaq12wsx', 'india123', 'college123', 'student123',
  'cyber123', 'test1234', 'root123', 'changeme', 'secret123',
]);

const KEYBOARD_SEQUENCES = [
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', '0987654321',
  'abcdefghijklmnopqrstuvwxyz', 'zyxwvutsrqponmlkjihgfedcba', 'qazwsxedc',
];

const PASSPHRASE_WORDS = [
  'harbor', 'cobalt', 'lantern', 'summit', 'timber', 'compass', 'quartz', 'meadow',
  'voyage', 'cipher', 'falcon', 'anchor', 'glacier', 'velvet', 'cedar', 'canyon',
  'prism', 'orbit', 'beacon', 'aurora', 'matrix', 'signal', 'mosaic', 'horizon',
  'granite', 'eclipse', 'breeze', 'shield', 'canvas', 'nectar', 'phoenix', 'ripple',
];

function deLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't');
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0.01) return 'Instant (< 0.01 sec)';
  if (seconds < 1) return `${Math.round(seconds * 1000)} milliseconds`;
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} days`;
  const months = days / 30.44;
  if (months < 12) return `${Math.round(months)} months`;
  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years).toLocaleString()} years`;
  if (years < 1_000_000) return `${Math.round(years / 1000).toLocaleString()} thousand years`;
  if (years < 1_000_000_000) return `${Math.round(years / 1_000_000).toLocaleString()} million years`;
  return 'Centuries+ (practically uncrackable)';
}

function hasSequentialRun(input: string): string | null {
  const lower = input.toLowerCase();
  for (const seq of KEYBOARD_SEQUENCES) {
    for (let i = 0; i <= seq.length - 4; i += 1) {
      const sub = seq.slice(i, i + 4);
      if (lower.includes(sub)) return sub;
    }
  }
  return null;
}

export function analyzePasswordLocally(password: string): PasswordAnalysisResult {
  if (!password) {
    return {
      score: 0,
      tier: 'Very Weak',
      entropyBits: 0,
      poolSize: 0,
      crackTimes: {
        onlineThrottled: '—',
        offlineSlowHash: '—',
        offlineFastGpu: '—',
      },
      criteria: {
        length12: false,
        hasLower: false,
        hasUpper: false,
        hasNumber: false,
        hasSymbol: false,
        noCommonPattern: true,
      },
      detectedPatterns: [],
      suggestions: ['Type a password above to evaluate its strength entirely on your device.'],
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const length12 = password.length >= 12;

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSymbol) poolSize += 33;
  if (poolSize === 0) poolSize = 1;

  const detectedPatterns: PasswordIssue[] = [];
  let penaltyBits = 0;

  const lower = password.toLowerCase();
  const normalizedLeet = deLeet(password);

  if (COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(normalizedLeet)) {
    detectedPatterns.push({
      title: 'Common breached password match',
      detail: 'This password (or a simple symbol substitution of it) appears in major credential breach lists tested first by automated cracking tools.',
      severity: 'danger',
    });
    penaltyBits += 42;
  }

  const seqMatch = hasSequentialRun(password);
  if (seqMatch) {
    detectedPatterns.push({
      title: `Predictable keyboard or character sequence ("${seqMatch}")`,
      detail: 'Sequential letters, numbers, or adjacent keyboard keys drastically shrink the real search space attackers need to guess.',
      severity: 'danger',
    });
    penaltyBits += 18;
  }

  const repeatMatch = password.match(/(.)\1{2,}/);
  if (repeatMatch) {
    detectedPatterns.push({
      title: `Repeated character run ("${repeatMatch[0]}")`,
      detail: 'Repeating the same character adds length without meaningful randomness.',
      severity: 'warning',
    });
    penaltyBits += 12;
  }

  if (/(19\d\d|20[0-2]\d)/.test(password)) {
    detectedPatterns.push({
      title: 'Contains a likely calendar year',
      detail: 'Attackers append years (1980–2026) in standard rule-based password cracking attacks.',
      severity: 'warning',
    });
    penaltyBits += 10;
  }

  if (/^[a-zA-Z]+[0-9]{1,3}[!@#$%^&*]?$/.test(password)) {
    detectedPatterns.push({
      title: 'Predictable "Word + Numbers + Symbol" structure',
      detail: 'Capitalizing the first letter and adding digits/symbols at the end is one of the most common human patterns targeted by mask attacks.',
      severity: 'warning',
    });
    penaltyBits += 14;
  }

  if (password.length < 8) {
    detectedPatterns.push({
      title: `Short password length (${password.length} characters)`,
      detail: 'Passwords shorter than 8 characters can be brute-forced quickly even with mixed character sets.',
      severity: 'danger',
    });
    penaltyBits += 20;
  }

  const rawEntropy = password.length * Math.log2(poolSize);
  const uniqueChars = new Set(password).size;
  const diversityFactor = Math.min(1, uniqueChars / Math.min(password.length, 10));
  const effectiveEntropy = Math.max(0, Number((rawEntropy * (0.65 + 0.35 * diversityFactor) - penaltyBits).toFixed(1)));

  // Calculate cracking times from effective guesses (average = 2^(H-1))
  const avgGuesses = Math.pow(2, Math.max(0, effectiveEntropy - 1));
  const crackTimes = {
    onlineThrottled: formatDuration(avgGuesses / 10),          // 10 guesses/sec throttled login
    offlineSlowHash: formatDuration(avgGuesses / 10_000),      // 10k guesses/sec bcrypt/Argon2 cluster
    offlineFastGpu: formatDuration(avgGuesses / 10_000_000_000), // 10B guesses/sec fast unsalted GPU rig
  };

  let score = Math.round(Math.min(100, (effectiveEntropy / 85) * 100));
  if (COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(normalizedLeet)) {
    score = Math.min(score, 12);
  }
  if (password.length < 6) {
    score = Math.min(score, 15);
  }

  let tier: PasswordAnalysisResult['tier'];
  if (score >= 82) tier = 'Very Strong';
  else if (score >= 62) tier = 'Strong';
  else if (score >= 42) tier = 'Fair';
  else if (score >= 22) tier = 'Weak';
  else tier = 'Very Weak';

  const suggestions: string[] = [];
  if (password.length < 14) {
    suggestions.push('Increase length to at least 14–16 characters — length grows cracking resistance exponentially.');
  }
  if (!hasUpper || !hasLower) {
    suggestions.push('Mix uppercase and lowercase letters in unexpected positions (not only the first letter).');
  }
  if (!hasNumber) {
    suggestions.push('Insert digits inside the password rather than appending a year or "123" at the end.');
  }
  if (!hasSymbol) {
    suggestions.push('Include symbols (e.g., #, %, -, &) between words or characters to expand the symbol pool.');
  }
  if (detectedPatterns.length > 0) {
    suggestions.push('Replace predictable patterns with 4 unrelated random words (passphrase) plus numbers and symbols.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Excellent password strength! Store it safely in a reputable password manager and never reuse it across sites.');
    suggestions.push('Pair this password with Multi-Factor Authentication (MFA) for defense-in-depth.');
  }

  return {
    score,
    tier,
    entropyBits: effectiveEntropy,
    poolSize,
    crackTimes,
    criteria: {
      length12,
      hasLower,
      hasUpper,
      hasNumber,
      hasSymbol,
      noCommonPattern: detectedPatterns.length === 0,
    },
    detectedPatterns,
    suggestions,
  };
}

export function generateSecurePassphrase(): string {
  const arr = new Uint32Array(6);
  window.crypto.getRandomValues(arr);
  const words: string[] = [];
  for (let i = 0; i < 4; i += 1) {
    const word = PASSPHRASE_WORDS[arr[i] % PASSPHRASE_WORDS.length];
    words.push(i % 2 === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word);
  }
  const num = 10 + (arr[4] % 89);
  const symbols = ['!', '#', '$', '%', '&', '@', '?'];
  const sym = symbols[arr[5] % symbols.length];
  return `${words[0]}-${words[1]}-${num}${sym}-${words[2]}-${words[3]}`;
}
