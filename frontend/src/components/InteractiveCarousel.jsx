import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import './InteractiveCarousel.css';

export default function InteractiveCarousel({
  items = [],
  renderItem,
  title,
  subtitle,
  badge,
  autoPlayInterval = 4200,
  cardWidth = 310,
  gap = 18,
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const count = items.length;

  const scrollToIndex = useCallback(
    (index) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const clamped = ((index % count) + count) % count;
      setActiveIndex(clamped);
      const step = cardWidth + gap;
      track.scrollTo({
        left: clamped * step,
        behavior: 'smooth',
      });
    },
    [count, cardWidth, gap]
  );

  const handleNext = useCallback(() => {
    scrollToIndex(activeIndex + 1);
  }, [activeIndex, scrollToIndex]);

  const handlePrev = useCallback(() => {
    scrollToIndex(activeIndex - 1);
  }, [activeIndex, scrollToIndex]);

  useEffect(() => {
    if (count <= 1 || isPaused || userPaused || !autoPlayInterval) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % count;
        const track = trackRef.current;
        if (track) {
          const maxScroll = track.scrollWidth - track.clientWidth;
          const targetLeft = next * (cardWidth + gap);
          track.scrollTo({
            left: targetLeft > maxScroll + 12 ? 0 : targetLeft,
            behavior: 'smooth',
          });
          if (targetLeft > maxScroll + 12) return 0;
        }
        return next;
      });
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [count, isPaused, userPaused, autoPlayInterval, cardWidth, gap]);

  const handleScrollSync = () => {
    const track = trackRef.current;
    if (!track) return;
    const step = cardWidth + gap;
    const approx = Math.round(track.scrollLeft / step);
    if (approx >= 0 && approx < count && approx !== activeIndex) {
      setActiveIndex(approx);
    }
  };

  if (count === 0) return null;

  return (
    <div
      className="icarousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {(title || count > 1) && (
        <div className="icarousel-header">
          <div>
            {badge && <span className="badge badge-accent icarousel-badge">{badge}</span>}
            {title && <h3 className="icarousel-title">{title}</h3>}
            {subtitle && <p className="icarousel-subtitle">{subtitle}</p>}
          </div>

          {count > 1 && (
            <div className="icarousel-controls">
              <button
                type="button"
                className="icarousel-ctrl-btn"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Resume auto-moving carousel' : 'Pause auto-moving carousel'}
                title={userPaused ? 'Play' : 'Pause'}
              >
                {userPaused ? <Play size={15} /> : <Pause size={15} />}
              </button>
              <button
                type="button"
                className="icarousel-ctrl-btn"
                onClick={handlePrev}
                aria-label="Previous slide"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                className="icarousel-ctrl-btn icarousel-ctrl-primary"
                onClick={handleNext}
                aria-label="Next slide"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </div>
      )}

      <div
        ref={trackRef}
        className="icarousel-track"
        style={{ gap: `${gap}px` }}
        onScroll={handleScrollSync}
      >
        {items.map((item, idx) => (
          <div
            key={item._id || item.id || idx}
            className={`icarousel-slide ${idx === activeIndex ? 'icarousel-slide-active' : ''}`}
            style={{ flex: `0 0 min(${cardWidth}px, 84vw)` }}
          >
            {renderItem(item, idx)}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="icarousel-dots" role="tablist" aria-label="Carousel slides">
          {items.map((item, idx) => (
            <button
              key={item._id || item.id || idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Slide ${idx + 1}`}
              className={`icarousel-dot ${idx === activeIndex ? 'icarousel-dot-active' : ''}`}
              onClick={() => scrollToIndex(idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
