import { Menu, Calendar } from 'lucide-react';
import './DashboardHeader.css';

export default function DashboardHeader({
  title,
  subtitle,
  onMenuOpen,
  actions,
}) {
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="dash-header">
      <div className="dash-header-left">
        <button
          type="button"
          className="dash-menu-trigger"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>
        <div>
          <div className="dash-date-pill">
            <Calendar size={13} />
            <span>{todayLabel}</span>
          </div>
          <h1 className="dash-title">{title}</h1>
          {subtitle && <p className="dash-subtitle">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="dash-header-actions">{actions}</div>}
    </header>
  );
}
