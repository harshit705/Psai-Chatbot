import React from 'react';

/**
 * Crisp vector PSAI. brand mark + wordmark.
 */
const BrandLogo = ({ size = 'md' }) => {
  const sizes = {
    sm: { icon: 24, font: 18 },
    md: { icon: 28, font: 21 },
    lg: { icon: 36, font: 26 },
  };
  const { icon, font } = sizes[size] || sizes.md;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(icon * 0.34),
        userSelect: 'none',
      }}
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <path d="M16 10H44L56 22V40L44 52H26L13 61V46L8 40V20L16 10Z" fill="#064E3B" />
        <path d="M16 10H38L31 22H11L16 10Z" fill="#10B981" />
        <path d="M38 10L56 22L47 34L31 22L38 10Z" fill="#059669" />
        <path d="M13 46L29 31L37 38L13 61V46Z" fill="#10B981" />
        <path d="M21 29L34 19L30 30L44 28L29 42L33 32L21 29Z" fill="#FFFFFF" />
      </svg>
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
          fontSize: font,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: '#111110',
        }}
      >
        PSAI<span style={{ color: '#059669' }}>.</span>
      </span>
    </span>
  );
};

export default BrandLogo;
