import './NutritionCard.css';

export default function NutritionCard({
  label,
  value,
  unit = '',
  icon: Icon,
  accent = 'sage',
  subtitle,
  progress,
}) {
  return (
    <article className={`nutrition-card card card-interactive nutrition-card-${accent}`}>
      <div className="nutrition-card-top">
        <span className="nutrition-card-label">{label}</span>
        {Icon && (
          <span className="nutrition-card-icon">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
      </div>

      <div className="nutrition-card-value-row">
        <strong className="nutrition-card-value">{value}</strong>
        {unit && <span className="nutrition-card-unit">{unit}</span>}
      </div>

      {subtitle && <p className="nutrition-card-sub">{subtitle}</p>}

      {typeof progress === 'number' && (
        <div className="nutrition-card-track">
          <div
            className="nutrition-card-fill"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </article>
  );
}
