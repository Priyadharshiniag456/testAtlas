import './ProgressRing.css';

export default function ProgressRing({
  value = 0,
  max = 2100,
  size = 192,
  strokeWidth = 14,
  label = 'Calories',
  unit = 'kcal',
}) {
  const safeMax = max > 0 ? max : 1;
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const percent = Math.round((value / safeMax) * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ratio * circumference;

  return (
    <div className="progress-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="progress-ring-svg" role="img" aria-label={`${label}: ${Math.round(value)} of ${max} ${unit}`}>
        <defs>
          <linearGradient id="nutrifyRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF6351" />
            <stop offset="35%" stopColor="#F59E0B" />
            <stop offset="70%" stopColor="#14A39A" />
            <stop offset="100%" stopColor="#5E4AE3" />
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-ring-fg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke="url(#nutrifyRingGrad)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="progress-ring-center">
        <span className="progress-ring-pct">{percent}%</span>
        <strong className="progress-ring-val">{Math.round(value)}</strong>
        <span className="progress-ring-meta">
          of {max} {unit}
        </span>
      </div>
    </div>
  );
}
