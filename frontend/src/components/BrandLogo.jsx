export default function BrandLogo({ dark = false, size = 'md' }) {
  const isSm = size === 'sm';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '9px' : '11px',
      }}
    >
      <span
        style={{
          width: isSm ? 34 : 40,
          height: isSm ? 34 : 40,
          borderRadius: isSm ? '11px' : '13px',
          background: dark
            ? 'linear-gradient(135deg, #FFD166 0%, #FF9F68 100%)'
            : 'linear-gradient(135deg, #EF6351 0%, #B53D73 55%, #5E4AE3 100%)',
          display: 'grid',
          placeItems: 'center',
          boxShadow: dark
            ? '0 4px 14px rgba(255, 159, 104, 0.35)'
            : '0 6px 18px rgba(181, 61, 115, 0.28)',
          flexShrink: 0,
        }}
      >
        <svg
          width={isSm ? 19 : 22}
          height={isSm ? 19 : 22}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M19.5 4.5C12.5 4.5 6.5 8.5 5 16.5C8.5 16.5 13 15 16.5 11.5C14.5 14.5 11 17 6.5 18.5C8 19.5 10.5 20 13 19.5C17.5 18.5 20.5 13.5 19.5 4.5Z"
            fill={dark ? '#1B264F' : '#FFFFFF'}
          />
          <circle cx="8" cy="8.5" r="1.75" fill={dark ? '#B53D73' : '#FFD166'} />
        </svg>
      </span>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: isSm ? '1.22rem' : '1.42rem',
          letterSpacing: '-0.03em',
          color: dark ? '#FFFFFF' : '#1F2430',
        }}
      >
        Nutrify
      </span>
    </span>
  );
}
