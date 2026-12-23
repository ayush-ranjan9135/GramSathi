import React, { useId } from 'react';

/** Four plots of land divided by two village roads. */
export const BrandMark = ({ size = 36, className = '' }) => {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      <clipPath id={clip}><rect width="40" height="40" rx="10" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path fill="#2E4AA6" d="M0 0h40v40H0z" />
        <path fill="#F5BC1E" d="M22 0h18v17L22 12z" />
        <path fill="#4BA76B" d="M0 22l17 6v12H0z" />
        <path fill="none" stroke="#fff" strokeWidth="4.5" d="M-2 14l44 13M23-2l-8 44" />
      </g>
    </svg>
  );
};

const Brand = ({ size = 36, light = false, compact = false }) => (
  <span className="inline-flex items-center gap-2.5">
    <BrandMark size={size} />
    {!compact && (
      <span className={`font-display text-[23px] font-bold leading-none tracking-[-0.01em] ${light ? 'text-white' : 'text-ink-900'}`}>
        GramSathi
      </span>
    )}
  </span>
);

export default Brand;
