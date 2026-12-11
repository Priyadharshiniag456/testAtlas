import './ProgressBar.css';

export default function ProgressBar({
  label,
  value = 0,
  max = 100,
  unit = 'g',
  tone = 'primary',
}) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.round((value / safeMax) * 100));

  return (
    <div className="pbar">
      <div className="pbar-head">
        <span className="pbar-label">{label}</span>
        <span className="pbar-numbers">
          <strong>{value.toFixed(1)}</strong> / {max} {unit}
        </span>
      </div>
      <div className="pbar-track" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}>
        <div className={`pbar-fill pbar-fill-${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
