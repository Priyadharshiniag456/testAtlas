import './LoadingSpinner.css';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div className={`spinner-wrapper ${fullScreen ? 'spinner-fullscreen' : ''}`}>
      <div className="spinner-ring" aria-hidden="true">
        <span />
      </div>
      {label && <p className="spinner-label">{label}</p>}
    </div>
  );
}
