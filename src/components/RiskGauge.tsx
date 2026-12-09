import type { RiskLevel } from '../types/security';

interface RiskGaugeProps {
  score: number;
  maxScore?: number;
  label: string;
  riskLevel?: RiskLevel;
  invertColors?: boolean; // true when higher score is better (e.g., Website Security score)
}

export function RiskGauge({
  score,
  maxScore = 100,
  label,
  riskLevel,
  invertColors = false,
}: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(maxScore, score));
  const pct = clamped / maxScore;
  const radius = 54;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct);

  let strokeColor = '#16A34A';
  let textColor = 'text-emerald-600 dark:text-emerald-400';

  if (invertColors) {
    if (score >= 80) {
      strokeColor = '#16A34A';
      textColor = 'text-emerald-600 dark:text-emerald-400';
    } else if (score >= 55) {
      strokeColor = '#D97706';
      textColor = 'text-amber-600 dark:text-amber-400';
    } else {
      strokeColor = '#DC2626';
      textColor = 'text-red-600 dark:text-red-400';
    }
  } else {
    const level =
      riskLevel ?? (score >= 70 ? 'high' : score >= 45 ? 'suspicious' : score >= 20 ? 'low' : 'safe');
    if (level === 'high') {
      strokeColor = '#DC2626';
      textColor = 'text-red-600 dark:text-red-400';
    } else if (level === 'suspicious') {
      strokeColor = '#EA580C';
      textColor = 'text-orange-600 dark:text-orange-400';
    } else if (level === 'low') {
      strokeColor = '#D97706';
      textColor = 'text-amber-600 dark:text-amber-400';
    }
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 140 84"
        className="w-44 h-28 overflow-visible"
        role="img"
        aria-label={`${label}: ${clamped} out of ${maxScore}`}
      >
        <path
          d="M 16 72 A 54 54 0 0 1 124 72"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-slate-200 dark:text-slate-800"
        />
        <path
          d="M 16 72 A 54 54 0 0 1 124 72"
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
        <text
          x="70"
          y="60"
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-50 font-mono font-bold text-3xl tabular-nums"
        >
          {clamped}
        </text>
        <text
          x="70"
          y="76"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 font-mono text-[11px] tabular-nums"
        >
          / {maxScore}
        </text>
      </svg>
      <p className={`mt-1 text-xs font-semibold text-center ${textColor}`}>{label}</p>
    </div>
  );
}
