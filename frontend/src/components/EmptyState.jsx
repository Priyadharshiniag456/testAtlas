import { Leaf } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({
  icon: Icon = Leaf,
  title = 'Nothing recorded yet',
  description = 'Start tracking your meals to unlock real-time nutritional summaries.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state card">
      <div className="empty-state-icon">
        <Icon size={28} strokeWidth={1.75} />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
