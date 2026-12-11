import { useState } from 'react';
import { Utensils } from 'lucide-react';

export default function FoodImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`food-img-fallback ${className}`}
        style={{
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(135deg, #E8EFE3 0%, #F7F5ED 100%)',
          color: '#173F35',
        }}
        aria-label={alt}
      >
        <Utensils size={28} strokeWidth={1.6} opacity={0.6} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
